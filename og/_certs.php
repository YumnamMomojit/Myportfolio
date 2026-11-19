<?php
// Shared by share.php and og/card.php: the certificate list, the share link's parameters and the
// certificate codes. The codes are the same as the browser's certCode() in js/certs.js (Cloud
// Island), courses/agentic-ai/js/certs.js and courses/ai-engineer/js/certs.js; if one of those
// changes, change cert_code() here too (tools/test_cert_codes.mjs compares them).
declare(strict_types=1);

function cert_list(): array {
    static $certs = null;
    return $certs ??= json_decode((string) @file_get_contents(__DIR__ . '/certs/certs.json'), true) ?: [];
}

function param(string $key, string $pattern): string {
    $v = isset($_GET[$key]) && is_string($_GET[$key]) ? trim($_GET[$key]) : '';
    return preg_match($pattern, $v) ? $v : '';
}

// The learner's name from ?n=, with control characters and runs of spaces made single spaces
function name_param(): string {
    if (!isset($_GET['n']) || !is_string($_GET['n'])) return '';
    $clean = trim((string) preg_replace('/[\p{C}\s]+/u', ' ', $_GET['n']));
    return preg_match('/^.{1,60}/u', $clean, $m) ? trim($m[0]) : '';
}

// The share link's parameters, checked (empty when missing or malformed)
function share_params(): array {
    return [
        'n' => name_param(),
        'c' => param('c', '/^[a-z][a-z0-9-]{1,40}$/'),
        'd' => param('d', '/^\d{4}-\d{2}-\d{2}$/'),
        'k' => param('k', '/^[A-Z]{2,3}-[0-9A-Z]{4}-[0-9A-Z]{4}$/'),
        'r' => param('r', '/^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}$/'),
        's' => param('s', '/^[0-9a-f]{40}$/'),
        'u' => param('u', '/^\d{1,20}$/'),
    ];
}

// Math.imul: 32-bit multiply, kept as an unsigned 32-bit value
function imul32(int $a, int $b): int {
    $a &= 0xFFFFFFFF;
    $b &= 0xFFFFFFFF;
    return (($a & 0xFFFF) * $b + (((($a >> 16) * $b) & 0xFFFF) << 16)) & 0xFFFFFFFF;
}

// cyrb53 from js/hash.js. JavaScript hashes UTF-16 code units, so the string is read as UTF-16.
function cyrb53(string $str, int $seed = 2026): string {
    $h1 = (0xdeadbeef ^ $seed) & 0xFFFFFFFF;
    $h2 = (0x41c6ce57 ^ $seed) & 0xFFFFFFFF;
    $utf16 = function_exists('mb_convert_encoding') ? mb_convert_encoding($str, 'UTF-16LE', 'UTF-8') : iconv('UTF-8', 'UTF-16LE', $str);
    foreach (unpack('v*', (string) $utf16) ?: [] as $ch) {
        $h1 = imul32($h1 ^ $ch, 2654435761);
        $h2 = imul32($h2 ^ $ch, 1597334677);
    }
    $h1 = imul32($h1 ^ ($h1 >> 16), 2246822507) ^ imul32($h2 ^ ($h2 >> 13), 3266489909);
    $h2 = imul32($h2 ^ ($h2 >> 16), 2246822507) ^ imul32($h1 ^ ($h1 >> 13), 3266489909);
    $n = 4294967296 * (2097151 & $h2) + $h1;
    // .toString(36), written out because base_convert() goes through floats
    $s = '';
    do {
        $s = '0123456789abcdefghijklmnopqrstuvwxyz'[$n % 36] . $s;
        $n = intdiv($n, 36);
    } while ($n > 0);
    return $s;
}

// A certificate's code, as each course writes it. proof is "owner/repo@sha#run" for the
// Agentic AI final certificate and empty otherwise.
function cert_code(string $course, string $name, string $id, string $date, string $proof = ''): string {
    $formats = [
        'Cloud Island' => ['CI', "$name|$id|$date"],
        'Agentic AI Saga' => ['AAI', "agentic-ai|$name|$id|$date|$proof"],
        'AI Engineer Saga' => ['AIE', "ai-engineer|$name|$id|$date"],
    ];
    if (!isset($formats[$course])) return '';
    [$prefix, $text] = $formats[$course];
    $h = str_pad(strtoupper(cyrb53($text)), 10, '0', STR_PAD_LEFT);
    return $prefix . '-' . substr($h, 0, 4) . '-' . substr($h, 4, 4);
}

// The proof part of the code, from the share link's r, s and u (the final Agentic AI certificate),
// built like courses/agentic-ai/verify.html builds it
function cert_proof(array $q): string {
    return $q['r'] !== '' ? "{$q['r']}@{$q['s']}#{$q['u']}" : '';
}

// True when the link's code k belongs to its name, certificate and date, as on the check pages
function cert_code_ok(array $q): bool {
    $cert = cert_list()[$q['c']] ?? null;
    if (!$cert || $q['n'] === '' || $q['d'] === '' || $q['k'] === '') return false;
    $proof = cert_proof($q);
    if ($q['c'] === 'aai-final' && $proof === '') return false;
    return hash_equals(cert_code($cert['course'], $q['n'], $q['c'], $q['d'], $proof), $q['k']);
}
