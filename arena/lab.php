<?php
declare(strict_types=1);

// Unranked presence only. These self-reported snapshots never enter the race API.
require_once __DIR__.'/store.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
const LAB_HOST_TTL = 150;
const LAB_AGENT_TTL = 60;

function respond(array $output, int $status=200): never {
    http_response_code($status);
    echo json_encode($output, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
    exit;
}
function reject(string $message, int $status=422): never {
    respond(['error'=>$message], $status);
}
function roomCapacity(int $xp): int {
    $tiers = json_decode(file_get_contents(__DIR__.'/lab.json'), true, 8, JSON_THROW_ON_ERROR);
    $capacity = 1;
    foreach ($tiers as $tier) {
        if (1 + intdiv($xp, 250) >= $tier['level']) $capacity = $tier['capacity'];
    }
    return $capacity;
}
function snapshot(array $in, array $tasks): array {
    $xp = $in['xp'] ?? null;
    if (!is_int($xp) || $xp < 0 || $xp > 10000000) reject('Invalid XP.');
    $pose = $in['pose'] ?? null;
    if (!is_array($pose) || count($pose)!==4 || !array_is_list($pose)) reject('Invalid position.');
    foreach ($pose as $n) {
        if ((!is_float($n) && !is_int($n)) || !is_finite($n) || abs($n)>1000) reject('Invalid coordinate.');
    }
    $ride = $in['ride'] ?? null;
    if (!in_array($ride, [null,'bicycle','motorbike','pony'],true)) reject('Invalid ride.');
    $done = $in['done'] ?? [];
    $target = $in['target'] ?? '';
    if (!is_array($done) || !array_is_list($done) || count($done)>count($tasks)) reject('Invalid quests.');
    foreach ($done as $id) if (!in_array($id,$tasks,true)) reject('Invalid quest.');
    if ($target!=='' && !in_array($target,$tasks,true)) reject('Invalid target.');
    $zone = $in['zone'] ?? 'Cloud Island';
    if (!is_string($zone) || strlen($zone)>96 || preg_match('/[<>\p{C}]/u',$zone)) reject('Invalid zone.');
    return ['xp'=>$xp, 'pose'=>$pose, 'ground'=>($in['ground']??true)===true,
        'ride'=>$ride,'zone'=>$zone,'done'=>array_values(array_unique($done)),'target'=>$target];
}

try {
    if (($_SERVER['REQUEST_METHOD']??'')!=='POST' || ($_SERVER['HTTP_X_ISLAND_LAB']??'')!=='1') {
        reject('Use the island lab controls.',405);
    }
    $raw = file_get_contents('php://input',false,null,0,4097);
    if (strlen($raw)>4096) reject('Snapshot too large.',413);
    $in = json_decode($raw,true,8);
    if (!is_array($in)) reject('Invalid request.',400);
    $action = $in['action'] ?? '';
    if (!in_array($action,['create','join','sync','leave'],true)) reject('Unknown action.');
    $creating = $action==='create';
    $entering = $creating || $action==='join';
    $code = $creating ? bin2hex(random_bytes(12)) : ($in['room'] ?? '');
    if (!is_string($code) || !preg_match('/^[a-f0-9]{24}$/D',$code)) reject('Invalid invitation.');
    $key = $entering ? bin2hex(random_bytes(24)) : ($in['key'] ?? '');
    if (!is_string($key) || !preg_match('/^[a-f0-9]{48}$/D',$key)) reject('Invalid agent key.',403);
    $hash = hash('sha256',$key);
    $tasks = array_values(array_filter(array_keys(course()),static fn($id)=>!str_starts_with($id,'orbit-')));
    if ($action!=='leave') $frame = snapshot($in,$tasks);
    if ($entering) {
        $alias = $in['alias'] ?? '';
        if (!is_string($alias) || !preg_match('/^[\p{L}\p{M}\p{N} ._-]{0,20}$/uD',$alias))
            reject('Use up to 20 letters, numbers, spaces, dots, underscores or hyphens.');
        $alias = trim($alias);
    }
    if ($creating && roomCapacity($frame['xp'])===1) reject('Reach level 5 to open a room.',403);
    $db = raceDb();
    $db->exec('CREATE TABLE IF NOT EXISTS lab_rooms (
        code TEXT PRIMARY KEY, host_seen INTEGER NOT NULL, origin TEXT NOT NULL, body TEXT NOT NULL
    ); CREATE INDEX IF NOT EXISTS lab_expiry ON lab_rooms(host_seen)');
    // Serialize the read, free-slot selection and write, even on multi-worker PHP.
    $db->exec('BEGIN IMMEDIATE');
    $now = time();
    if ($creating || random_int(1,100)===1) {
        queryRace($db,'DELETE FROM lab_rooms WHERE host_seen < ?',[$now-LAB_HOST_TTL]);
    }
    if ($creating) {
        $origin = hash('sha256',$_SERVER['REMOTE_ADDR']??'local');
        if ((int)queryRace($db,'SELECT count(*) FROM lab_rooms WHERE origin=?',[$origin])->fetchColumn()>=40)
            reject('Too many active rooms. Close an unused room and retry.',429);
        $room = ['started'=>$now,'peers'=>[],'completed'=>[]];
    } else {
        $body = queryRace($db,'SELECT body FROM lab_rooms WHERE code=? AND host_seen>=?',
            [$code,$now-LAB_HOST_TTL])->fetchColumn();
        if (!$body) reject('This room closed or its host disconnected.',410);
        $room = json_decode($body,true,12,JSON_THROW_ON_ERROR);
    }
    $peers = &$room['peers'];
    $slot = 0;
    foreach ($peers as $i=>$p) {
        if ($i!==1 && $p['seen'] < $now-LAB_AGENT_TTL) unset($peers[$i]);
        elseif (hash_equals($p['hash'],$hash)) $slot = $i;
    }
    if (!$entering && !$slot) reject('This agent seat expired. Reopen your invitation.',403);
    if ($action==='leave' && $slot===1) {
        queryRace($db,'DELETE FROM lab_rooms WHERE code=?',[$code]);
        $db->exec('COMMIT');
        respond(['left'=>true]);
    }
    if ($entering) {
        $limit = roomCapacity($creating ? $frame['xp'] : $peers[1]['xp']);
        for ($slot=1; $slot<=$limit && isset($peers[$slot]); $slot++) {}
        if ($slot>$limit) reject("Room full. All $limit agents are connected.",409);
        if ($alias==='') $alias = sprintf('Agent %02d',$slot);
        $peers[$slot] = ['alias'=>$alias,'hash'=>$hash,'joined'=>$now,'slot'=>$slot];
        if (!$creating) {
            // A new robot inherits access to the host's islands, never their answers or saves.
            $frame['xp'] = intdiv($peers[1]['xp'],250)*250;
            $frame['pose'] = null; // rendered after its first position update
            $frame['done'] = [];
        }
    }
    if ($action==='leave') {
        unset($peers[$slot]);
    } else {
        $peer = $peers[$slot];
        $frame['xp'] = max($peer['xp']??0,$frame['xp']);
        $peers[$slot] = array_merge($peer,$frame,['seen'=>$now]);
        $room['completed'] = array_values(array_unique(array_merge($room['completed'],$frame['done'])));
    }
    ksort($peers);
    $encoded = json_encode($room,JSON_THROW_ON_ERROR);
    if ($creating) {
        queryRace($db,'INSERT INTO lab_rooms(code,host_seen,origin,body) VALUES(?,?,?,?)',[$code,$now,$origin,$encoded]);
    } else {
        queryRace($db,'UPDATE lab_rooms SET host_seen=?, body=? WHERE code=?',[$peers[1]['seen'],$encoded,$code]);
    }
    $db->exec('COMMIT');
    if ($action==='leave') respond(['left'=>true]);
    $public = [];
    foreach ($peers as $p) {
        unset($p['hash']);
        $public[] = $p;
    }
    $out = ['room'=>$code,'slot'=>$slot,'capacity'=>roomCapacity($peers[1]['xp']),
        'started'=>$room['started'],'now'=>$now,'agents'=>$public,'completed'=>$room['completed']];
    if ($entering) $out['key']=$key;
    respond($out);
} catch (Throwable $e) {
    if (isset($db)) {
        try { $db->exec('ROLLBACK'); } catch (Throwable) {}
    }
    error_log('Agent lab: '.$e->getMessage());
    reject('The agent lab is temporarily unavailable. Please retry.',503);
}
