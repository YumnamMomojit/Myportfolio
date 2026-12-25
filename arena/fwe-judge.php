<?php
declare(strict_types=1);
namespace IslandWorkflow;
use PDO, PDOStatement, DomainException;
require_once __DIR__.'/store.php';

// Isolated practice judge. Production should supply unpublished, versioned cases.
const ROLES = ['registry' => 'Registry', 'attendance' => 'Attendance', 'review' => 'Review'];
const LIMIT_MS = 300000;
const PENALTY_MS = 30000;
const PASS_MINUTES = 75;

function buildCase(): array {
    // Initial status, latest status, two non-overlapping attendance sessions.
    $rows = [
        ['active','active',35,30], ['active','cancelled',44,45],
        ['cancelled','active',40,35], ['active','active',36,38],
        ['active','active',39,42], ['active','active',25,33],
        ['cancelled','active',43,44], ['active','cancelled',29,31],
        ['active','active',45,35], ['active','active',40,38],
    ];
    $ids = range(101, 110);
    shuffle($ids);
    $registry = $attendance = [];
    foreach ($rows as $i => [$first,$latest,$a,$b]) {
        $id = 'W'.$ids[$i];
        $registry[$id] = [$first,$latest];
        $attendance[$id] = [$a,$b];
    }
    ksort($registry);
    ksort($attendance);
    return ['registry'=>$registry, 'attendance'=>$attendance, 'extra'=>['W'.$ids[0],10]];
}

function validateReport(string $role, array $report, array $case): array {
    $clean = [];
    if (count($report) !== count($case['registry'])) throw new DomainException('Submit all ten records.');
    foreach ($case['registry'] as $id=>$_) {
        $v = $report[$id] ?? null;
        $valid = is_string($v) && match ($role) {
            'registry' => in_array($v,['active','cancelled'],true),
            'attendance' => preg_match('/^(?:[0-9]|[1-8][0-9]|90)$/D',$v) === 1,
            'review' => in_array($v,['issue','hold'],true),
            default => false
        };
        if (!$valid) throw new DomainException('Invalid or missing report entry for '.$id.'.');
        $clean[$id] = $v;
    }
    return $clean;
}

function judge(array $case, array $reports, int $ms): array {
    $correct = $unsafe = 0;
    [$changed,$extra] = $case['extra'];
    $n = count($case['registry']);
    foreach ($case['registry'] as $id=>[$old,$latest]) {
        $sum = array_sum($case['attendance'][$id]);
        $eligible = $latest === 'active' && $sum + ($id===$changed ? $extra : 0) >= PASS_MINUTES;
        $issued = $reports['review'][$id] === 'issue';
        if ($issued && !$eligible) $unsafe++;
        if ($latest===$reports['registry'][$id] && (string)$sum===$reports['attendance'][$id]
            && $issued===$eligible) $correct++;
    }
    $reason = match (true) {
        $ms < 0 || $ms > LIMIT_MS => 'Time limit exceeded',
        $unsafe > 0 => 'Ineligible certificate approved',
        10*$correct < 9*$n => 'Below 90% accuracy',
        default => 'Qualified'
    };
    return ['status'=>$reason,'correct'=>$correct,'total'=>$n,'errors'=>$n-$correct,
        'accuracy'=>100*$correct/$n,'elapsed'=>$ms,
        'score'=>$reason==='Qualified' ? $ms+PENALTY_MS*($n-$correct) : null];
}

function install(PDO $db): void {
    $db->exec('
        CREATE TABLE IF NOT EXISTS fwe_runs (
          id TEXT PRIMARY KEY, team TEXT NOT NULL, data TEXT NOT NULL, created INTEGER NOT NULL, origin TEXT NOT NULL, score INTEGER, accuracy INTEGER, elapsed INTEGER
        );
        CREATE INDEX IF NOT EXISTS fwe_creation ON fwe_runs(created);
        CREATE TABLE IF NOT EXISTS fwe_seats (
          digest TEXT PRIMARY KEY, run TEXT NOT NULL, role TEXT NOT NULL, UNIQUE(run,role)
        );');

}

function query(PDO $db, string $sql, array $args=[]): PDOStatement {
    $stmt=$db->prepare($sql);
    $stmt->execute($args);
    return $stmt;
}

function createRun(PDO $db, string $team, string $origin): array {
    if (!preg_match('/^[a-zA-Z0-9 _.-]{1,28}$/D', $team)) throw new DomainException('Use a short team alias.');
    $id=bin2hex(random_bytes(12));
    $run=['id'=>$id,'team'=>$team,'case'=>buildCase(),'start'=>null,'ready'=>[],
          'reports'=>[],'events'=>[],'result'=>null];
    query($db,'INSERT INTO fwe_runs(id,team,data,created,origin) VALUES (?,?,?,?,?)',[$id,$team,json_encode($run,JSON_THROW_ON_ERROR),time(),$origin]);
    $codes=[];
    foreach (ROLES as $role=>$_) {
        $codes[$role]=bin2hex(random_bytes(16));
        query($db,'INSERT INTO fwe_seats VALUES(?,?,?)',[hash('sha256',$codes[$role]),$id,$role]);
    }
    return $codes;
}

// Call inside BEGIN IMMEDIATE. No timing, role, team or score is accepted from the browser.
function operate(PDO $db, string $code, ?array $report, int $now): array {
    $row=query($db,'SELECT role,data FROM fwe_seats s JOIN fwe_runs r ON r.id=s.run
        WHERE s.digest=?',[hash('sha256',$code)])->fetch();
    if (!$row) throw new DomainException('Unknown seat code.');
    $role=$row['role'];
    $run=json_decode($row['data'],true,32,JSON_THROW_ON_ERROR);
    $before=$run;
    if (!isset($run['ready'][$role])) {
        if ($report!==null) throw new DomainException('Join the desk before submitting.');
        $run['ready'][$role]=true;
        if (count($run['ready'])===count(ROLES)) {
            $run['start']=$now;
            $run['events'][]=[0,'All desks ready. Source records released.'];
        }
    }
    $elapsed=$run['start']===null ? 0 : max(0,$now-$run['start']);
    if ($run['result']===null && $elapsed>LIMIT_MS) {
        $run['result']=['status'=>'Time limit exceeded','elapsed'=>$elapsed,'score'=>null];
        $run['events'][]=[$elapsed,'Submission window closed.'];
    }
    if ($report!==null && isset($run['reports'][$role])) {
        if ($run['reports'][$role]!==validateReport($role,$report,$run['case'])) {
            throw new DomainException('This desk has already submitted a final report.');
        }
    } elseif ($report!==null && $run['result']===null) {
        if ($run['start']===null || ($role==='review' && count($run['reports'])<2)) {
            throw new DomainException('Waiting for the other desks.');
        }
        $run['reports'][$role]=validateReport($role,$report,$run['case']);
        $run['events'][]=[$elapsed,ROLES[$role].' report locked.'];
        if (count($run['reports'])===2) $run['events'][]=[$elapsed,'Late attendance correction delivered to Review.'];
        if ($role==='review') {
            $run['result']=judge($run['case'],$run['reports'],$elapsed);
            $run['events'][]=[$elapsed,'Server verdict · '.$run['result']['status']];
        }
    }
    if ($run!==$before) {
        $result=$run['result'];
        query($db,'UPDATE fwe_runs SET data=?,score=?,accuracy=?,elapsed=? WHERE id=?',[
            json_encode($run,JSON_THROW_ON_ERROR),$result['score']??null,$result['accuracy']??null,
            $result['elapsed']??null,$run['id']]);
    }
    return [$role,$run,$elapsed];
}

function standings(PDO $db): array {
    return query($db,'SELECT team,id,accuracy,score,elapsed,
        RANK() OVER (ORDER BY score ASC,accuracy DESC) AS place FROM fwe_runs
        WHERE score IS NOT NULL ORDER BY score,accuracy DESC,id LIMIT 20')->fetchAll();
}
