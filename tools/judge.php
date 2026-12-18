<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require __DIR__.'/../arena/store.php';
$db=raceDb();
$season=raceSeason();
$cmd=$argv[1]??'list';
$id=$argv[2]??'';
if ($cmd==='list') {
    $data=queryRace($db,'SELECT id,team,agent,state,elapsed,reviewed FROM races WHERE season=? ORDER BY started DESC LIMIT 100',[$season])->fetchAll();
} elseif ($cmd==='show') {
    $data=queryRace($db,'SELECT id,team,agent,state,elapsed,started,checks FROM races WHERE season=? AND id=?',[$season,$id])->fetch();
    if ($data) $data['checks']=json_decode($data['checks'],true);
} elseif ($cmd==='approve' || $cmd==='reject') {
    $target=$cmd==='approve'?'finished':'rejected';
    $data=['changed'=>queryRace($db,"UPDATE races SET state=?,reviewed=1 WHERE season=? AND id=? AND state IN ('pending','finished') AND elapsed IS NOT NULL",
        [$target,$season,$id])->rowCount()];
} else { fwrite(STDERR,"Use list, show ID, approve ID or reject ID.\n"); exit(1); }
echo json_encode($data,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE).PHP_EOL;
