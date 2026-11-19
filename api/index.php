<?php
// The courses API: optional learner accounts, so stars and certificates follow a learner
// to any device. index.php?r=<route>:
//   GET  me                       who is signed in (or null)
//   POST signup  {name, email, password}
//   POST login   {email, password}
//   POST logout
//   GET  progress&course=<id>     this learner's saved progress for a course
//   POST progress {course, data}  merge and save (stars only go up)
//   POST reset    {course}        clear one course's saved progress
//   POST delete   {password}      delete the account and everything saved with it
declare(strict_types=1);
require __DIR__ . '/_lib.php';

$route = $_GET['r'] ?? '';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    if ($method === 'GET' && $route === 'me') {
        $l = current_learner();
        json_out(200, ['ok' => true, 'learner' => $l ? public_learner($l) : null]);
    }

    if ($method === 'GET' && $route === 'progress') {
        $l = require_learner();
        $course = course_id($_GET['course'] ?? '');
        $st = db()->prepare('SELECT data FROM course_progress WHERE learner_id = ? AND course = ?');
        $st->execute([$l['id'], $course]);
        $row = $st->fetch();
        json_out(200, ['ok' => true, 'data' => $row ? json_decode($row['data'], true) : null]);
    }

    if ($method !== 'POST') fail(405, 'Method not allowed.');
    $in = read_json();

    switch ($route) {
        case 'signup': {
            $name = clean_name($in['name'] ?? '');
            $email = clean_email($in['email'] ?? '');
            $pass = (string) ($in['password'] ?? '');
            if ($name === '') fail(422, 'Please enter your name.');
            if ($email === null) fail(422, 'Please enter a valid email address.');
            if (strlen($pass) < 8) fail(422, 'Use a password of at least 8 characters.');
            if (strlen($pass) > 200) fail(422, 'That password is too long.');
            if (too_many('signup', null, 5, 0, 60)) fail(429, 'Too many new accounts from here. Try again in an hour.');
            note_attempt('signup', $email);
            $st = db()->prepare('SELECT 1 FROM learners WHERE email = ?');
            $st->execute([$email]);
            if ($st->fetchColumn()) fail(409, 'An account with this email already exists. Sign in instead.');
            db()->prepare('INSERT INTO learners (email, name, pass_hash, last_login) VALUES (?, ?, ?, NOW())')
                ->execute([$email, $name, password_hash($pass, PASSWORD_DEFAULT)]);
            $id = (int) db()->lastInsertId();
            issue_token($id);
            json_out(201, ['ok' => true, 'learner' => public_learner(['email' => $email, 'name' => $name, 'role' => 'learner'])]);
        }

        case 'login': {
            $email = clean_email($in['email'] ?? '');
            $pass = (string) ($in['password'] ?? '');
            if (too_many('login', $email, 10, 5, 15)) fail(429, 'Too many attempts. Wait 15 minutes and try again.');
            $st = db()->prepare('SELECT id, email, name, role, pass_hash FROM learners WHERE email = ?');
            $st->execute([$email ?? '']);
            $row = $st->fetch();
            // check a dummy hash for unknown emails too, so timing doesn't reveal who has an account
            $ok = password_verify($pass, $row['pass_hash'] ?? '$2y$10$abcdefghijklmnopqrstuuJ0rJk2y8b8yQ0b1y8bQh0nXb3l4t5y.');
            if (!$row || !$ok) {
                note_attempt('login', $email);
                fail(401, 'That email and password don’t match.');
            }
            if (password_needs_rehash($row['pass_hash'], PASSWORD_DEFAULT)) {
                db()->prepare('UPDATE learners SET pass_hash = ? WHERE id = ?')->execute([password_hash($pass, PASSWORD_DEFAULT), $row['id']]);
            }
            db()->prepare('UPDATE learners SET last_login = NOW() WHERE id = ?')->execute([$row['id']]);
            db()->prepare('DELETE FROM auth_tokens WHERE learner_id = ? AND expires_at < NOW()')->execute([$row['id']]);
            issue_token((int) $row['id']);
            json_out(200, ['ok' => true, 'learner' => public_learner($row)]);
        }

        case 'logout':
            end_token();
            json_out(200, ['ok' => true]);

        case 'progress': {
            $l = require_learner();
            $course = course_id($in['course'] ?? '');
            $data = $in['data'] ?? null;
            if (!is_array($data)) fail(422, 'Missing progress data.');
            if (strlen(json_encode($data)) > 100000) fail(413, 'That progress is too large to save.');
            $pdo = db();
            $pdo->beginTransaction();
            $st = $pdo->prepare('SELECT data FROM course_progress WHERE learner_id = ? AND course = ? FOR UPDATE');
            $st->execute([$l['id'], $course]);
            $old = ($row = $st->fetch()) ? (json_decode($row['data'], true) ?: []) : [];
            $merged = merge_progress($old, $data);
            $pdo->prepare('INSERT INTO course_progress (learner_id, course, data) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)')
                ->execute([$l['id'], $course, json_encode($merged, JSON_UNESCAPED_UNICODE)]);
            $pdo->commit();
            json_out(200, ['ok' => true, 'data' => $merged]);
        }

        case 'reset': {
            $l = require_learner();
            db()->prepare('DELETE FROM course_progress WHERE learner_id = ? AND course = ?')->execute([$l['id'], course_id($in['course'] ?? '')]);
            json_out(200, ['ok' => true]);
        }

        case 'delete': {
            $l = require_learner();
            $st = db()->prepare('SELECT pass_hash FROM learners WHERE id = ?');
            $st->execute([$l['id']]);
            if (!password_verify((string) ($in['password'] ?? ''), (string) $st->fetchColumn())) fail(401, 'That password is not right.');
            db()->prepare('DELETE FROM learners WHERE id = ?')->execute([$l['id']]);
            end_token();
            json_out(200, ['ok' => true]);
        }
    }
    fail(404, 'Unknown request.');
} catch (PDOException $e) {
    error_log('courses api: ' . $e->getMessage());
    fail(500, 'Something went wrong on the server. Please try again.');
}

function require_learner(): array {
    $l = current_learner();
    if (!$l) fail(401, 'Please sign in first.');
    return $l;
}
function course_id(string $id): string {
    if (!in_array($id, COURSES, true)) fail(422, 'Unknown course.');
    return $id;
}
function clean_name(string $s): string {
    return mb_substr(trim(preg_replace('/[\x00-\x1F\x7F<>]/u', '', $s) ?? ''), 0, 60);
}
function clean_email(string $s): ?string {
    $s = strtolower(trim($s));
    return strlen($s) <= 190 && filter_var($s, FILTER_VALIDATE_EMAIL) ? $s : null;
}
