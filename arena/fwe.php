<?php
declare(strict_types=1);
namespace IslandWorkflow;
require_once __DIR__.'/fwe-judge.php';
use PDO, DomainException, Throwable;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function seatView(PDO $db, string $role, array $run, int $ms): array {
    $out=['role'=>$role, 'elapsed'=>$ms, 'started'=>$run['start']!==null,
          'locked'=>array_keys($run['reports']), 'events'=>$run['events']];
    if ($run['result']!==null) {
        $result=$run['result'];
        $rank=null;
        if ($result['score']!==null) {
            $rank=1+(int)query($db,'SELECT COUNT(*) FROM fwe_runs WHERE score<? OR (score=? AND accuracy>?)',
                [$result['score'],$result['score'],$result['accuracy']])->fetchColumn();
        }
        return $out+['result'=>$result,'rank'=>$rank,'id'=>substr($run['id'],0,8)];
    }
    if (!$out['started'] || isset($run['reports'][$role])) return $out;
    if ($role!=='review') return $out+['rows'=>$run['case'][$role]];
    if (count($run['reports'])<2) return $out;
    $rows=[];
    foreach ($run['reports']['registry'] as $id=>$status) {
        $rows[$id]=[$status,(int)$run['reports']['attendance'][$id]];
    }
    return $out+['rows'=>$rows,'extra'=>$run['case']['extra'],'threshold'=>PASS_MINUTES];
}

try {
    if (($_SERVER['REQUEST_METHOD']??'')!=='POST' || ($_SERVER['HTTP_X_ISLAND_FWE']??'')!=='1')
        throw new DomainException('Use the workflow desks.');
    $raw=file_get_contents('php://input',false,null,0,4097);
    $body=strlen($raw)<=4096 ? json_decode($raw,true,8) : null;
    if (!is_array($body)) throw new DomainException('Invalid request.');
    $op=$body['op']??'';
    $db=\raceDb();
    install($db);
    $db->exec('BEGIN IMMEDIATE');
    $locked=true;
    if ($op==='create') {
        $origin=hash('sha256',$_SERVER['REMOTE_ADDR']??'local');
        if (query($db,'SELECT count(*) FROM fwe_runs WHERE origin=? AND created>=?',[$origin,time()-60])->fetchColumn()>=12) {
            throw new DomainException('Too many practice starts. Please wait one minute.');
        }
        // Keep practice data for a week. The ranked races table is never touched.
        $cutoff=time()-604800;
        query($db,'DELETE FROM fwe_seats WHERE run IN (SELECT id FROM fwe_runs WHERE created<?)',[$cutoff]);
        query($db,'DELETE FROM fwe_runs WHERE created<?',[$cutoff]);
        $out=['seats'=>createRun($db,'Island crew',$origin),'limit'=>LIMIT_MS];
    } elseif (in_array($op,['join','submit'],true) && is_string($body['code']??null)) {
        $report=null;
        if ($op==='submit') {
            $report=$body['records']??null;
            if (!is_array($report)) throw new DomainException('Missing report.');
        }
        $out=seatView($db,...operate($db,$body['code'],$report,(int)floor(microtime(true)*1000)));
    } else throw new DomainException('Unknown operation.');
    $db->exec('COMMIT');
    $locked=false;
    echo json_encode($out,JSON_THROW_ON_ERROR);
} catch (Throwable $e) {
    if (!empty($locked)) $db->exec('ROLLBACK');
    $known=$e instanceof DomainException;
    if (!$known) error_log('Workflow: '.$e->getMessage());
    http_response_code($known?422:503);
    echo json_encode(['error'=>$known?$e->getMessage():'Could not reach the workflow judge.']);
}
