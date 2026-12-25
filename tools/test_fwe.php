<?php
declare(strict_types=1);
namespace IslandWorkflow;
use PDO, Closure, DomainException, RuntimeException;
require_once __DIR__.'/../arena/fwe-judge.php';
if (PHP_SAPI !== 'cli') exit;

$db=new PDO('sqlite::memory:',null,null,[PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]); install($db);

function check(bool $ok, string $name): void {
    if (!$ok) throw new RuntimeException($name);
}
function denied(Closure $attempt): void {
    try { $attempt(); } catch (DomainException $e) { return; }
    throw new RuntimeException('Expected rejection');
}
function team(PDO $db, string $name, int $start): array {
    $codes=createRun($db,$name,'local');
    operate($db,$codes['attendance'],null,$start-10);
    [, $waiting]=operate($db,$codes['review'],null,$start-5);
    check($waiting['start']===null,'wait for third agent');
    [, $run]=operate($db,$codes['registry'],null,$start);
    check($run['start']===$start,'start on join');
    $c=$run['case'];
    $reports=[];
    foreach ($c['registry'] as $id=>[$early,$latest]) {
        $reports['registry'][$id]=$latest;
        $sum=array_sum($c['attendance'][$id]);
        $reports['attendance'][$id]=(string)$sum;
        $adjusted=$sum+($id===$c['extra'][0]?$c['extra'][1]:0);
        $reports['review'][$id]=$latest==='active' && $adjusted>=75 ? 'issue':'hold';
    }
    return [$codes,$reports,$c];
}
function finish(PDO $db, array $codes, array $reports, int $time): array {
    operate($db,$codes['attendance'],$reports['attendance'],1005);
    operate($db,$codes['registry'],$reports['registry'],1010);
    [, $run]=operate($db,$codes['review'],$reports['review'],1000+$time);
    return $run['result'];
}

denied(fn()=>operate($db,'wrong',null,1000));
[$codes,$reports,$case]=team($db,'A',1000);
denied(fn()=>operate($db,$codes['review'],$reports['review'],1001));
denied(fn()=>operate($db,$codes['registry'],[],1001));
denied(fn()=>operate($db,$codes['registry'],$reports['attendance'],1001));
operate($db,$codes['registry'],$reports['registry'],1002);
$edit=$reports['registry'];
$edit['W101']=$edit['W101']==='active'?'cancelled':'active';
denied(fn()=>operate($db,$codes['registry'],$edit,1004));
$one=finish($db,$codes,$reports,40000);
check($one['score']===40000 && $one['accuracy']==100,'clean');
[, $again]=operate($db,$codes['review'],$reports['review'],999999);
check($again['result']===$one && count($again['events'])===6,'idempotent replay');

[$codes,$reports,$case]=team($db,'B',1000);
$reports['review'][$case['extra'][0]]='hold';
$two=finish($db,$codes,$reports,10000);
check($two['score']===40000 && $two['accuracy']==90,'correction missed');
[$codes,$reports,$case]=team($db,'C',1000);
finish($db,$codes,$reports,40000);
$board=standings($db);
check(array_column($board,'place')===[1,1,3] && $board[2]['team']==='B','tiebreak and shared rank');
[$codes,$reports,$case]=team($db,'D',1000);
$reports['review'][array_search('hold',$reports['review'],true)]='issue';
check(finish($db,$codes,$reports,20)['status']==='Ineligible certificate approved','unsafe approval');
[$codes,$reports,$case]=team($db,'E',1000);
$reports['attendance']['W101']=$reports['attendance']['W102']='0';
check(finish($db,$codes,$reports,20)['status']==='Below 90% accuracy','quality floor');
[$codes,$reports,$case]=team($db,'F',1000);
check(finish($db,$codes,$reports,300001)['status']==='Time limit exceeded','timeout');
check(count(standings($db))===3,'excluded runs');
[$codes,$reports,$case]=team($db,'G',1000);
check(finish($db,$codes,$reports,300000)['score']===300000,'deadline boundary');
echo "Judge checks passed.\n";
