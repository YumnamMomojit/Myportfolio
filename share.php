<?php
// A certificate's share link. LinkedIn (and other sites) read this page's Open Graph tags to show
// the certificate's card, with the link under it, in a post. People who open the link are sent
// straight on to the certificate's check page.
//   share.php?c=<certificate id>&n=<name>&d=<date>&k=<code>[&r=<repo>&s=<commit>&u=<run>]
// The cards and the certificate list come from tools/make_share_cards.py (og/certs/). When the
// link's code checks out, the card is og/card.php, which writes the learner's name on it.
declare(strict_types=1);
require_once __DIR__ . '/og/_certs.php';

function h(string $s): string {
    return htmlspecialchars($s, ENT_QUOTES | ENT_HTML5, 'UTF-8');
}

$params = share_params();
$id = $params['c'];
$cert = cert_list()[$id] ?? null;
$name = $params['n'];
$q = array_filter($params, 'strlen');

// The site's own address, so the links work on any domain (and in a sub-folder)
$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
$host = preg_match('/^[A-Za-z0-9.-]+(:\d{1,5})?$/', $_SERVER['HTTP_HOST'] ?? '') ? $_SERVER['HTTP_HOST'] : 'localhost';
$dir = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/share.php')), '/');
$base = ($https ? 'https' : 'http') . '://' . $host . $dir;

if (!$cert) {
    header('Location: ' . $base . '/', true, 302);
    exit;
}

$title = $cert['title'];
$course = $cert['course'];
// The name appears (in the title, heading and card) only when the link's code is that name's
$personal = cert_code_ok($params);
$heading = $personal ? "$name earned “{$title}”" : "“{$title}” certificate";
$ogTitle = "$heading · $course";
$ogDesc = "{$cert['skill']}. Try for yours: play the free 3D course on Cloud Island by Yumnam Momojit Singh.";
$image = $personal ? "$base/og/card.php?" . http_build_query($q, '', '&', PHP_QUERY_RFC3986) : "$base/og/certs/$id.png";
$alt = $personal ? "$title certificate from $course, earned by $name" : "$title certificate from $course";
$self = "$base/share.php?" . http_build_query($q);
$check = "$base/{$cert['verify']}?" . http_build_query($q);
$courseUrl = $base . '/' . preg_replace('#[^a-z0-9/-]#', '', (string) ($cert['play'] ?? ''));

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: public, max-age=3600');
?><!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title><?= h($ogTitle) ?></title>
  <meta name="description" content="<?= h($ogDesc) ?>" />
  <link rel="canonical" href="<?= h($self) ?>" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Cloud Island Academy" />
  <meta property="og:url" content="<?= h($self) ?>" />
  <meta property="og:title" content="<?= h($ogTitle) ?>" />
  <meta property="og:description" content="<?= h($ogDesc) ?>" />
  <meta property="og:image" content="<?= h($image) ?>" />
  <meta property="og:image:secure_url" content="<?= h($image) ?>" />
  <meta property="og:image:type" content="image/png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="627" />
  <meta property="og:image:alt" content="<?= h($alt) ?>" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="<?= h($ogTitle) ?>" />
  <meta name="twitter:description" content="<?= h($ogDesc) ?>" />
  <meta name="twitter:image" content="<?= h($image) ?>" />
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 16px; background: #0f5f33; color: #fffdf3; font: 16px/1.5 system-ui, sans-serif; text-align: center; }
    img { width: min(720px, 100%); height: auto; border-radius: 16px; }
    a { color: #ffd54f; font-weight: 700; }
  </style>
</head>
<body>
  <main>
    <img src="<?= h($image) ?>" alt="<?= h($alt) ?>" />
    <p><?= h($heading) ?>. <a href="<?= h($check) ?>">See the certificate</a> · <a href="<?= h($courseUrl) ?>">Try for yours</a></p>
  </main>
  <script>location.replace(<?= json_encode($check, JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>);</script>
</body>
</html>
