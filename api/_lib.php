<?php
// Shared helpers for the courses API: config, database, JSON responses, sign-in tokens,
// request checks and rate limits. Not reachable directly (see .htaccess).
declare(strict_types=1);

const COURSES = ['ai-engineer', 'agentic-ai'];
const TOKEN_DAYS = 30;

// The config holds the database password, so it lives outside the web root (and outside git):
// one folder above public_html, or wherever COURSES_CONFIG points.
function config(): array {
    static $cfg = null;
    if ($cfg !== null) return $cfg;
    $path = getenv('COURSES_CONFIG') ?: dirname($_SERVER['DOCUMENT_ROOT'] ?? __DIR__ . '/..') . '/courses-config.php';
    if (!is_file($path)) fail(503, 'Accounts are not set up on this server yet.');
    $cfg = require $path;
    if (empty($cfg['db']['name']) || empty($cfg['secret']) || strlen((string) $cfg['secret']) < 32) fail(503, 'The accounts config is incomplete.');
    return $cfg;
}

function db(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    $c = config()['db'];
    try {
        $pdo = new PDO(
            sprintf('mysql:host=%s;dbname=%s;charset=utf8mb4', $c['host'] ?? 'localhost', $c['name']),
            $c['user'], $c['pass'],
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false]
        );
    } catch (PDOException $e) {
        error_log('courses api: database connection failed: ' . $e->getMessage());
        fail(503, 'The database is not reachable right now.');
    }
    ensure_schema($pdo);
    return $pdo;
}

// Creates the tables the first time the API runs (safe to repeat).
function ensure_schema(PDO $pdo): void {
    $flag = sys_get_temp_dir() . '/courses-schema-' . md5(config()['db']['name']) . '-v1';
    if (is_file($flag)) return;
    $sql = preg_replace('/^\s*--.*$/m', '', file_get_contents(__DIR__ . '/schema.sql'));
    foreach (array_filter(array_map('trim', explode(';', $sql))) as $statement) $pdo->exec($statement);
    @touch($flag);
}

function json_out(int $status, array $body): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function fail(int $status, string $message): never {
    json_out($status, ['ok' => false, 'error' => $message]);
}

// POSTs must come from the courses' own pages: JSON with our header, and a matching Origin.
// (A form on another site can't set the header, so it can't act for a signed-in learner.)
function read_json(): array {
    if (($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') !== 'cloud-island') fail(400, 'Bad request.');
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && parse_url($origin, PHP_URL_HOST) !== strtok($_SERVER['HTTP_HOST'] ?? '', ':')) fail(403, 'Cross-site request refused.');
    $raw = file_get_contents('php://input', false, null, 0, 200000);
    $data = json_decode($raw ?: 'null', true);
    if (!is_array($data)) fail(400, 'Expected a JSON body.');
    return $data;
}

// ------------------------------------------------------------ sign-in tokens
// The cookie holds "selector:validator". Only a hash of the validator is stored, so a leaked
// database can't be used to sign in.
function https(): bool {
    return ($_SERVER['HTTPS'] ?? '') === 'on' || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
}
function set_token_cookie(string $value, int $expires): void {
    setcookie('ci_auth', $value, ['expires' => $expires, 'path' => '/', 'secure' => https(), 'httponly' => true, 'samesite' => 'Lax']);
}
function issue_token(int $learnerId): void {
    $selector = bin2hex(random_bytes(9));
    $validator = bin2hex(random_bytes(32));
    $expires = time() + TOKEN_DAYS * 86400;
    db()->prepare('INSERT INTO auth_tokens (selector, validator_hash, learner_id, expires_at) VALUES (?, ?, ?, FROM_UNIXTIME(?))')
        ->execute([$selector, hash('sha256', $validator), $learnerId, $expires]);
    set_token_cookie("$selector:$validator", $expires);
}
function current_learner(): ?array {
    $cookie = $_COOKIE['ci_auth'] ?? '';
    if (!preg_match('/^([a-f0-9]{18}):([a-f0-9]{64})$/', $cookie, $m)) return null;
    $st = db()->prepare('SELECT t.validator_hash, l.id, l.email, l.name, l.role FROM auth_tokens t JOIN learners l ON l.id = t.learner_id WHERE t.selector = ? AND t.expires_at > NOW()');
    $st->execute([$m[1]]);
    $row = $st->fetch();
    if (!$row || !hash_equals($row['validator_hash'], hash('sha256', $m[2]))) return null;
    return ['id' => (int) $row['id'], 'email' => $row['email'], 'name' => $row['name'], 'role' => role_for($row)];
}
function end_token(): void {
    $cookie = $_COOKIE['ci_auth'] ?? '';
    if (preg_match('/^([a-f0-9]{18}):/', $cookie, $m)) db()->prepare('DELETE FROM auth_tokens WHERE selector = ?')->execute([$m[1]]);
    set_token_cookie('', time() - 3600);
}
// Teachers are listed by email in the config (or marked in the database).
function role_for(array $row): string {
    $teachers = array_map('strtolower', config()['teachers'] ?? []);
    return ($row['role'] ?? '') === 'teacher' || in_array(strtolower($row['email']), $teachers, true) ? 'teacher' : 'learner';
}
function public_learner(array $l): array {
    return ['name' => $l['name'], 'email' => $l['email'], 'role' => role_for($l)];
}

// ------------------------------------------------------------ rate limits
// Failed sign-ins and new accounts are counted per (hashed) IP and per email.
function ip_hash(): string {
    return hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '?', config()['secret']);
}
function too_many(string $kind, ?string $email, int $perIp, int $perEmail, int $minutes): bool {
    // the window is computed by the database, the same clock that stamps the attempts
    $st = db()->prepare('SELECT COUNT(*) FROM auth_attempts WHERE kind = ? AND ip_hash = ? AND at > NOW() - INTERVAL ? MINUTE');
    $st->execute([$kind, ip_hash(), $minutes]);
    if ((int) $st->fetchColumn() >= $perIp) return true;
    if ($email === null) return false;
    $st = db()->prepare('SELECT COUNT(*) FROM auth_attempts WHERE kind = ? AND email = ? AND at > NOW() - INTERVAL ? MINUTE');
    $st->execute([$kind, $email, $minutes]);
    return (int) $st->fetchColumn() >= $perEmail;
}
function note_attempt(string $kind, ?string $email): void {
    db()->prepare('INSERT INTO auth_attempts (kind, ip_hash, email, at) VALUES (?, ?, ?, NOW())')->execute([$kind, ip_hash(), $email]);
    if (random_int(1, 50) === 1) db()->exec('DELETE FROM auth_attempts WHERE at < NOW() - INTERVAL 2 DAY');
}

// ------------------------------------------------------------ progress
// Stars only ever go up; course data (certificates, names) merges key by key, newest wins.
function merge_progress(array $old, array $new): array {
    $out = ['stars' => [], 'extra' => []];
    foreach ([$old['stars'] ?? [], $new['stars'] ?? []] as $stars) {
        foreach ($stars as $id => $n) {
            if (!is_string($id) || strlen($id) > 60) continue;
            $n = max(0, min(3, (int) $n));
            $out['stars'][$id] = max($out['stars'][$id] ?? 0, $n);
        }
    }
    $out['extra'] = merge_extra($old['extra'] ?? [], $new['extra'] ?? []);
    return $out;
}
function merge_extra($old, $new) {
    if (is_array($old) && is_array($new) && !array_is_list($old) && !array_is_list($new)) {
        foreach ($new as $k => $v) $old[$k] = array_key_exists($k, $old) ? merge_extra($old[$k], $v) : $v;
        return $old;
    }
    return $new ?? $old;
}
