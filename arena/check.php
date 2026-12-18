<?php
declare(strict_types=1);
require_once __DIR__.'/orbit.php';

// Plausibility checks for browser-reported milestones. These do not attest the client.
function sameItems(mixed $a, array $b): bool {
    if (!is_array($a) || !array_is_list($a)) return false;
    sort($a);
    sort($b);
    return $a === $b;
}
function checkMilestone(string $id, array $e, int $ms, array $prior, string $run): bool {
    $goal = course()[$id] ?? null;
    if (!$goal || ($e['value'] ?? null) !== $goal || !is_int($e['xp'] ?? null) ||
        $e['xp'] < 0 || !is_int($e['actions'] ?? null) || $e['actions'] < 1 ||
        !is_int($e['x'] ?? null) || !is_int($e['z'] ?? null) || hypot($e['x'],$e['z']) > 245) return false;
    if ($prior) {
        $last = end($prior)['evidence'];
        if ($e['xp'] < $last['xp'] || $e['actions'] < $last['actions']) return false;
    }
    $proof = $e['proof'] ?? null;
    if (str_starts_with($id,'orbit-')) {
        return validOrbit($run,$id,$proof,$ms,$prior,$e['actions']);
    }
    $quizzes = [
        'learn-agent'=>[0,1,1], 'learn-three'=>[1,0,2], 'learn-ml'=>[1,0,1],
        'learn-nn'=>[1,0,1], 'learn-cnn'=>[0,1,1], 'polo-story'=>[0,1,1]
    ];
    if (in_array($id, ['lanterns','calendar','polo-story','polo'], true) && $e['xp'] < 500) return false;
    if (isset($quizzes[$id])) return $proof === $quizzes[$id];
    if ($id === 'puzzle-math' || $id === 'puzzle-code') {
        $ids = $id === 'puzzle-math' ? ['m-pow','m-zeros','m-domino','m-catalan','m-coupon','m-crt']
                                      : ['c-trace','c-xor','c-collatz','c-lev','c-queens','c-bsearch'];
        return is_array($proof) && count($proof) === 3 &&
            count(array_filter($ids, fn($i)=>in_array($i,$proof,true))) === 3;
    }
    return match($id) {
        'gems'=>sameItems($proof,range(0,5)),
        'calendar'=>sameItems($proof,range(0,11)),
        'lanterns'=>sameItems($proof,['sajibu','heikru','mera','ningol','imoinu','yaosang']),
        'dog-gold'=>is_array($proof) && count($proof) === 10 &&
            count(array_filter(range(0,12),fn($i)=>in_array($i,$proof,true))) === 10,
        'craft'=>isset($prior['dog-gold']) && sameItems($proof,['kennel','collar','statue']),
        'forest-quest'=>$e['xp'] >= 750 && $proof === 6,
        'desert-quest'=>$e['xp'] >= 1250 && $proof === [true,true,true,true],
        'rubik'=>in_array($proof,[3,20],true),
        'hometown'=>$proof === true,
        'bike'=>$ms >= 4500 && $proof === 'bicycle',
        'moto'=>$proof === 'motorbike',
        'jump'=>$ms >= 4800,
        'summit'=>hypot($e['x']+26,$e['z']+39)<19,
        'splash','hoops','polo'=>true,
        default=>false
    };
}
