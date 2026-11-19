<?php
// A certificate's share card with the learner's name on it: the plain card og/certs/<id>.png,
// with "<name> earned" written over its "CERTIFICATE EARNED" line, so the title under it reads on.
// share.php points LinkedIn's og:image here.
//   og/card.php?c=<certificate id>&n=<name>&d=<date>&k=<code>[&r=<repo>&s=<commit>&u=<run>]
// The name is drawn only when k is the code of that name, certificate and date (as on the check
// pages) and the bundled font can draw it; otherwise the plain card is sent. Drawn cards are kept
// in og/cache/, named by their code.
declare(strict_types=1);
require_once __DIR__ . '/_certs.php';

const FONT_BOLD = __DIR__ . '/fonts/OpenSans-Bold.ttf';
const FONT_SEMI = __DIR__ . '/fonts/OpenSans-SemiBold.ttf';
const CACHE_DIR = __DIR__ . '/cache';
const CACHE_MAX = 3000; // cards kept on disk; past this, cards are drawn each time instead

// Where the name goes on the 1200 × 627 card (see tools/make_share_cards.py): the text block
// starts at x 470 and is 660 px wide; the label above the title is cleared from y 50 to 145.
const TEXT_X = 470, TEXT_W = 660, CLEAR_TOP = 50, CLEAR_BOTTOM = 145, BASELINE = 124;

function send_png(string $file, int $maxAge): void {
    header('Content-Type: image/png');
    header('Content-Length: ' . filesize($file));
    header("Cache-Control: public, max-age=$maxAge");
    readfile($file);
    exit;
}

// Width in pixels of text at a pixel size (GD sizes are points at 96 dpi)
function text_width(string $font, float $px, string $text): int {
    $box = imagettfbbox($px * 0.75, 0, $font, $text);
    return $box ? $box[2] - $box[0] : PHP_INT_MAX;
}

// True when a TrueType font has a glyph for every character of text (read from its cmap table,
// format 12 or 4), so no name is drawn with empty boxes
function font_has_all(string $font, string $text): bool {
    $data = (string) @file_get_contents($font);
    if (strlen($data) < 12) return false;
    $u16 = fn(int $at) => unpack('n', $data, $at)[1];
    $u32 = fn(int $at) => unpack('N', $data, $at)[1];
    $cmap = null;
    for ($i = 0, $n = $u16(4); $i < $n; $i++) {
        if (substr($data, 12 + 16 * $i, 4) === 'cmap') $cmap = $u32(12 + 16 * $i + 8);
    }
    if ($cmap === null) return false;
    $sub = [];
    for ($i = 0, $n = $u16($cmap + 2); $i < $n; $i++) {
        $at = $cmap + 4 + 8 * $i;
        $sub[$u16($at) . '.' . $u16($at + 2)] = $cmap + $u32($at + 4);
    }
    $chars = array_unique(mb_str_split($text));
    if (isset($sub['3.10']) && $u16($sub['3.10']) === 12) {
        $t = $sub['3.10'];
        $groups = [];
        for ($g = 0, $n = $u32($t + 12); $g < $n; $g++) $groups[] = [$u32($t + 16 + 12 * $g), $u32($t + 20 + 12 * $g), $u32($t + 24 + 12 * $g)];
        foreach ($chars as $ch) {
            $cp = mb_ord($ch);
            $found = false;
            foreach ($groups as [$start, $end, $glyph]) {
                if ($cp >= $start && $cp <= $end) { $found = $glyph + $cp - $start > 0; break; }
            }
            if (!$found) return false;
        }
        return true;
    }
    $t = $sub['3.1'] ?? $sub['0.3'] ?? null;
    if ($t === null || $u16($t) !== 4) return false;
    $segs = $u16($t + 6) >> 1;
    $ends = $t + 14;
    $starts = $ends + 2 * $segs + 2;
    $deltas = $starts + 2 * $segs;
    $ranges = $deltas + 2 * $segs;
    foreach ($chars as $ch) {
        $cp = mb_ord($ch);
        $glyph = 0;
        for ($s = 0; $s < $segs; $s++) {
            if ($cp > $u16($ends + 2 * $s)) continue;
            $start = $u16($starts + 2 * $s);
            if ($cp < $start) break;
            $offset = $u16($ranges + 2 * $s);
            $glyph = $offset === 0 ? $cp : $u16($ranges + 2 * $s + $offset + 2 * ($cp - $start));
            if ($glyph !== 0) $glyph = ($glyph + $u16($deltas + 2 * $s)) & 0xFFFF;
            break;
        }
        if ($glyph === 0) return false;
    }
    return true;
}

// The card as PNG bytes, or null when the name can't be drawn well
function draw_card(string $plain, string $name): ?string {
    if (!function_exists('imagettftext') || !function_exists('mb_str_split')) return null;
    if (class_exists('Normalizer')) $name = Normalizer::normalize($name, Normalizer::FORM_C) ?: $name;
    // GD writes left to right without joining letters, so only scripts that need neither
    if (!preg_match('/^[\p{Latin}\p{Greek}\p{Cyrillic}\p{Common}\p{Inherited}]+$/u', $name)) return null;
    if (!font_has_all(FONT_BOLD, $name)) return null;
    $img = @imagecreatefrompng($plain);
    if (!$img || imagesx($img) !== 1200 || imagesy($img) !== 627) return null;
    if (!imageistruecolor($img)) imagepalettetotruecolor($img);
    imagealphablending($img, true);

    // Clear the label: each row of the card is one colour of its top-to-bottom gradient, read
    // from the empty strip right of the text
    for ($y = CLEAR_TOP; $y <= CLEAR_BOTTOM; $y++) {
        imageline($img, TEXT_X - 6, $y, TEXT_X + TEXT_W + 10, $y, imagecolorat($img, 1150, $y));
    }

    // "<name> earned" on one line, as large as fits; very long names are shortened with "…"
    $space = fn(int $px) => text_width(FONT_SEMI, $px, 'x x') - text_width(FONT_SEMI, $px, 'xx');
    $fits = fn(string $s, int $px) => text_width(FONT_BOLD, $px, $s) + $space($px) + text_width(FONT_SEMI, $px, 'earned') <= TEXT_W;
    $px = 46;
    while ($px > 30 && !$fits($name, $px)) $px -= 2;
    $chars = mb_str_split($name);
    while (!$fits($name, $px) && count($chars) > 1) {
        array_pop($chars);
        $name = rtrim(implode('', $chars)) . '…';
    }
    $gold = imagecolorallocate($img, 0xf5, 0xb3, 0x01);
    $mint = imagecolorallocate($img, 0xdf, 0xf3, 0xe4);
    $box = imagettftext($img, $px * 0.75, 0, TEXT_X, BASELINE, $gold, FONT_BOLD, $name);
    if (!$box) return null;
    imagettftext($img, $px * 0.75, 0, $box[2] + $space($px), BASELINE, $mint, FONT_SEMI, 'earned');

    ob_start();
    imagepng($img, null, 9);
    return (string) ob_get_clean();
}

// Saves a drawn card, unless the cache is full. The folder is made on first use, closed to
// browsers (it would list everyone's names) and kept out of git.
function cache_put(string $file, string $png): bool {
    if (!is_dir(CACHE_DIR)) {
        if (!@mkdir(CACHE_DIR, 0755, true)) return false;
        @file_put_contents(CACHE_DIR . '/.htaccess', "Options -Indexes\n<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Deny from all\n</IfModule>\n");
        @file_put_contents(CACHE_DIR . '/.gitignore', "*\n");
    }
    if (iterator_count(new FilesystemIterator(CACHE_DIR)) >= CACHE_MAX + 2) return false;
    $tmp = $file . '.' . bin2hex(random_bytes(4)) . '.tmp';
    if (@file_put_contents($tmp, $png) === strlen($png) && @rename($tmp, $file)) return true;
    @unlink($tmp);
    return false;
}

$q = share_params();
$cert = cert_list()[$q['c']] ?? null;
$plain = __DIR__ . "/certs/{$q['c']}.png";
if (!$cert || !is_file($plain)) {
    http_response_code(404);
    exit;
}
if (!cert_code_ok($q)) send_png($plain, 86400);

// Named by the code, plus a hash of what the code covers, so two names that happen to share a
// code never share a card
$key = $q['k'] . '-' . substr(hash('sha256', implode("\n", [$q['c'], $q['n'], $q['d'], cert_proof($q)])), 0, 12);
$cached = CACHE_DIR . "/$key.png";
if (is_file($cached)) send_png($cached, 604800);

$png = draw_card($plain, $q['n']);
if ($png === null) send_png($plain, 86400);
if (cache_put($cached, $png)) send_png($cached, 604800);
header('Content-Type: image/png');
header('Content-Length: ' . strlen($png));
header('Cache-Control: public, max-age=604800');
echo $png;
