<?php
declare(strict_types=1);
require_once __DIR__.'/store.php';
require_once __DIR__.'/check.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function send(array $body, int $status=200): never {
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR);
    exit;
}
function reject(string $message, int $status=400): never {
    send(['error'=>$message],$status);
}
function label(mixed $v): string {
    $s = is_string($v) ? trim($v) : '';
    if (!preg_match('/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._-]{0,23}$/uD',$s))
        reject('Use 1–24 letters or numbers, with spaces, dots, underscores or hyphens.',422);
    return $s;
}
function nowMs(): int { return (int)floor(microtime(true)*1000); }
function place(PDO $db,string $season,int $time): int {
    return 1+(int)queryRace($db,"SELECT COUNT(*) FROM races WHERE season=? AND state='finished' AND elapsed<?",[$season,$time])->fetchColumn();
}
function board(PDO $db,string $season,bool $open): never {
    $now=nowMs();
    $offset=min(1000000,max(0,(int)($_GET['offset']??0)));
    $size=25;
    $totals=queryRace($db,"SELECT COUNT(*) AS finishes, MIN(elapsed) AS best FROM races WHERE season=? AND state='finished'",[$season])->fetch();
    $live=queryRace($db,"SELECT id,team,agent,started,checks FROM races WHERE season=? AND state='running' AND stamp>=? ORDER BY started LIMIT 200",[$season,$now-60000])->fetchAll();
    $totals['active']=count($live)<200 ? count($live) : (int)queryRace($db,"SELECT COUNT(*) FROM races WHERE season=? AND state='running' AND stamp>=?",[$season,$now-60000])->fetchColumn();
    $rows=queryRace($db,"SELECT id,team,agent,elapsed,checks,reviewed,stamp FROM races WHERE season=? AND state='finished' ORDER BY elapsed,stamp,id LIMIT $size OFFSET $offset",[$season])->fetchAll();
    $rank=$rows ? place($db,$season,$rows[0]['elapsed']) : 0;
    $prev=null;
    foreach($rows as $i=>&$row) {
        if ($i && $prev!==$row['elapsed']) $rank=$offset+$i+1;
        $prev=$row['elapsed'];
        $row['rank']=$rank;
    }
    unset($row);
    $public=function($r) use ($now) {
        $r['splits']=array_map(fn($e)=>$e['ms'],json_decode($r['checks'],true));
        unset($r['checks']);
        $r['elapsed'] ??= max(0,$now-$r['started']);
        return $r;
    };
    send($totals+['season'=>$season,'open'=>$open,'total'=>count(course()),'offset'=>$offset,'pageSize'=>$size,
        'review'=>getenv('ARENA_REVIEW')==='1','live'=>array_map($public,$live),'rows'=>array_map($public,$rows)]);
}
try {
    $method=$_SERVER['REQUEST_METHOD'];
    $season=raceSeason();
    $open=getenv('ARENA_OPEN')!=='0';
    if ($method==='GET') board(raceDb(),$season,$open);
    if ($method!=='POST') reject('Use GET or POST.',405);
    if (($_SERVER['HTTP_X_CLOUD_RACE']??'')!=='1' ||
        !str_starts_with(strtolower($_SERVER['CONTENT_TYPE']??''),'application/json')) reject('Expected a game event.',415);
    if (isset($_SERVER['HTTP_ORIGIN']) && !in_array($_SERVER['HTTP_ORIGIN'],
        ['https://'.$_SERVER['HTTP_HOST'],'http://'.$_SERVER['HTTP_HOST']],true)) reject('Origin mismatch.',403);
    $raw=file_get_contents('php://input',false,null,0,4097);
    if (strlen($raw)>4096) reject('Event too large.',413);
    $body=json_decode($raw,true,8);
    if (!is_array($body)) reject('Expected a game event.');
    $op=$body['op']??'';
    $db=raceDb();
    // Serialize the read/modify/write for a checkpoint, even across PHP workers.
    $db->exec('BEGIN IMMEDIATE');
    $now=nowMs();
    if ($op==='start') {
        if (!$open) reject('Ranked entries are closed. Practice is still available.',409);
        $agent=label($body['agent']??null);
        $team=label($body['team']??null);
        $origin=hash('sha256',gmdate('Y-m-d').':'.($_SERVER['REMOTE_ADDR']??'local'));
        if (queryRace($db,'SELECT COUNT(*) FROM races WHERE origin=? AND started>?',[$origin,$now-60000])->fetchColumn()>=60)
            reject('Too many starts. Wait a minute before trying again.',429);
        queryRace($db,"DELETE FROM races WHERE state IN ('running','stopped') AND stamp<?",[$now-86400000]);
        $id=bin2hex(random_bytes(8));
        $secret=bin2hex(random_bytes(32));
        queryRace($db,'INSERT INTO races(id,secret,season,team,agent,started,stamp,origin) VALUES(?,?,?,?,?,?,?,?)',
            [$id,hash('sha256',$secret),$season,$team,$agent,$now,$now,$origin]);
        $db->exec('COMMIT');
        send(['id'=>$id,'secret'=>$secret,'season'=>$season,'elapsed'=>0],201);
    }
    $id=$body['id']??'';
    $key=$body['secret']??'';
    if (!is_string($id)||!is_string($key)) reject('Invalid entry.',403);
    $r=queryRace($db,'SELECT * FROM races WHERE id=? AND season=?',[$id,$season])->fetch();
    if (!$r || !hash_equals($r['secret'],hash('sha256',$key))) reject('This run is no longer available.',403);
    $state=$r['state'];
    $events=json_decode($r['checks'],true,16,JSON_THROW_ON_ERROR);
    $elapsed=$r['elapsed'] ?? max($r['stamp'],$now)-$r['started'];
    if ($state==='running') {
        if ($op==='check') {
            $task=$body['task']??null;
            $seq=$body['number']??null;
            if (!is_string($task) || !is_int($seq)) reject('Invalid checkpoint.',422);
            // A retry after a lost HTTP response must never create another split.
            if (isset($events[$task])) {
                if ($events[$task]['number']!==$seq) reject('Duplicate checkpoint.',409);
            } else {
                if ($seq!==count($events)+1) reject('Out-of-order checkpoint.',409);
                $e=$body['evidence']??null;
                if (!is_array($e)||!checkMilestone($task,$e,$elapsed,$events,$id)) reject('Checkpoint failed validation.',422);
                $events[$task]=['number'=>$seq,'ms'=>$elapsed,'evidence'=>$e];
                if (count($events)===count(course())) {
                    $state=getenv('ARENA_REVIEW')==='1' ? 'pending' : 'finished';
                }
            }
        } elseif ($op==='stop') $state='stopped';
        elseif ($op!=='pulse') reject('Unknown race event.');
        queryRace($db,'UPDATE races SET checks=?,stamp=?,state=?,elapsed=? WHERE id=?',
            [json_encode($events),max($now,$r['stamp']),$state,in_array($state,['finished','pending'],true)?$elapsed:null,$id]);
    }
    $result=['state'=>$state,'count'=>count($events),'elapsed'=>$elapsed];
    if ($state==='finished') $result['rank']=place($db,$season,$elapsed);
    if ($state==='pending'||$state==='finished') $result['splits']=array_map(fn($x)=>$x['ms'],$events);
    $db->exec('COMMIT');
    send($result);
} catch(Throwable $e) {
    error_log('Cloud Island race: '.$e->getMessage());
    reject('Ranked play is unavailable. You can still practice.',503);
}
