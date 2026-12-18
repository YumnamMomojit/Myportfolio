<?php
declare(strict_types=1);

// The same private database is shared by the HTTP scoreboard and the organizer CLI.
function raceDb(): PDO {
    $root = realpath(__DIR__ . '/..');
    $path = getenv('ARENA_DB') ?: dirname($root) . '/cloud-island-arena.sqlite';
    $parent = realpath(dirname($path));
    $web = realpath(($_SERVER['DOCUMENT_ROOT'] ?? '') ?: $root);
    if (!$parent || !$web || is_link($path) ||
        str_starts_with(strtolower($parent.DIRECTORY_SEPARATOR), strtolower($web.DIRECTORY_SEPARATOR))) {
        throw new RuntimeException('Use an existing directory outside the public site for ARENA_DB.');
    }
    $db = new PDO('sqlite:'.$path, null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
    $db->exec('PRAGMA busy_timeout=5000');
    $db->exec('PRAGMA journal_mode=WAL');
    $db->exec("CREATE TABLE IF NOT EXISTS races(
        id TEXT PRIMARY KEY, secret TEXT NOT NULL, season TEXT NOT NULL, team TEXT NOT NULL,
        agent TEXT NOT NULL, started INTEGER NOT NULL, stamp INTEGER NOT NULL, elapsed INTEGER,
        state TEXT NOT NULL DEFAULT 'running', checks TEXT NOT NULL DEFAULT '{}',
        reviewed INTEGER NOT NULL DEFAULT 0, origin TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS standings ON races(season,state,elapsed);
    CREATE INDEX IF NOT EXISTS starts ON races(origin,started)");
    return $db;
}
function raceSeason(): string {
    // Keep finishes from both older rulesets off the real-time leaderboard.
    return (getenv('ARENA_SEASON') ?: 'Season 03').' · Blade Run';
}
function queryRace(PDO $db, string $sql, array $values=[]): PDOStatement {
    $q = $db->prepare($sql);
    $q->execute($values);
    return $q;
}
function course(): array {
    $rounds = json_decode(file_get_contents(__DIR__.'/course.json'),true,32,JSON_THROW_ON_ERROR);
    return array_merge(...array_column($rounds, 'tasks'));
}
