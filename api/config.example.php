<?php
// TEMPLATE ONLY. Copy this to a file named courses-config.php ONE FOLDER ABOVE public_html
// (never inside it, and never commit the real one), then fill in the real values.
// .htaccess blocks this template from being served.
return [
    'db' => [
        'host' => 'localhost',          // Hostinger: the "MySQL host" shown in hPanel (usually localhost)
        'name' => 'u000000000_courses', // database name
        'user' => 'u000000000_courses', // database user
        'pass' => 'your-database-password',
    ],
    // A long random string (64+ characters). Used to hash IP addresses for rate limits.
    'secret' => 'replace-with-a-long-random-string',
    // Accounts with these emails can use Teacher mode (unlock every level).
    'teachers' => ['you@example.com'],
];
