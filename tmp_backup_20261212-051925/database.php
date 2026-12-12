<?php
/**
 * ISNM database configuration.
 * Production credentials are loaded from .env and should not be committed.
 *
 * The system uses exactly TWO databases:
 *   - igangaschool_system  (all ERP tables: students, staff, finance, ICT, payroll, ...)
 *   - igangaschool_website (public website content)
 *
 * STUDENTS, STAFF, ICT and PAYROLL constants are kept as aliases of the
 * system database for backward compatibility.
 */

if (!function_exists('isnm_env')) {
    function isnm_env(string $key, $default = null) {
        $value = getenv($key);
        if ($value === false && isset($_ENV[$key])) {
            $value = $_ENV[$key];
        }
        if ($value === false && isset($_SERVER[$key])) {
            $value = $_SERVER[$key];
        }
        return $value === false ? $default : $value;
    }
}

if (!function_exists('isnm_load_env')) {
    /**
     * Robust .env parser.
     * Handles UTF-8 BOMs, Windows CRLF line endings, null-byte corrupted files,
     * "export KEY=value" syntax and quoted values. A corrupted/empty file yields
     * no keys and never breaks boot.
     */
    function isnm_load_env(string $path, bool $override = false): void {
        // Capture (once) the keys that were supplied by the *real* process
        // environment (cPanel, Apache SetEnv, Passenger, Docker, systemd, a
        // Windows service account, etc.). Those must always win over any file so
        // a stale committed .env.production can never clobber live credentials.
        static $protectedKeys = null;
        if ($protectedKeys === null) {
            $protectedKeys = [];
            foreach (array_keys($_ENV + $_SERVER) as $k) {
                if (is_string($k) && $k !== '' && getenv($k) !== false) {
                    $protectedKeys[$k] = true;
                }
            }
        }

        if (!is_file($path) || !is_readable($path)) {
            return;
        }

        $contents = @file_get_contents($path);
        if ($contents === false || $contents === '') {
            return;
        }

        // Strip UTF-8 BOM and any stray null bytes (a previously corrupted .env
        // file must never poison the credential set).
        $contents = str_replace("\0", '', $contents);
        if (strncmp($contents, "\xEF\xBB\xBF", 3) === 0) {
            $contents = substr($contents, 3);
        }

        $lines = preg_split('/\r\n|\r|\n/', $contents) ?: [];
        foreach ($lines as $line) {
            $line = trim($line);
            if ($line === '' || strpos($line, '#') === 0) {
                continue;
            }
            if (stripos($line, 'export ') === 0) {
                $line = trim(substr($line, 7));
            }

            [$key, $value] = array_pad(explode('=', $line, 2), 2, '');
            $key = trim($key);
            $value = trim($value);

            if ($value !== '' && (($value[0] === '"' && substr($value, -1) === '"') || ($value[0] === "'" && substr($value, -1) === "'"))) {
                $value = substr($value, 1, -1);
            }

            if ($key === '') {
                continue;
            }
            // A live process environment variable always takes precedence.
            if (isset($protectedKeys[$key])) {
                continue;
            }
            // Respect higher-priority files that were loaded earlier unless this
            // file is explicitly allowed to override them.
            if (!$override && getenv($key) !== false) {
                continue;
            }
            $_ENV[$key] = $value;
            $_SERVER[$key] = $value;
            putenv($key . '=' . $value);
        }
    }
}

if (!function_exists('isnm_env_file_values')) {
    /**
     * Read the RAW values for every key from every env file, WITHOUT applying
     * precedence. The first key wins for the resolved constants (see load order
     * below), but this collector lets the connection layer try the value from
     * *any* file. That way a stale .env on a live host can never mask a valid
     * credential that only lives in .env.production (or vice-versa).
     *
     * Returns [ KEY => [value1, value2, ...] ].
     */
    function isnm_env_file_values(): array {
        static $cache = null;
        if ($cache !== null) {
            return $cache;
        }
        $cache = [];
        $files = [
            __DIR__ . '/../.env.production',
            __DIR__ . '/../.env',
            __DIR__ . '/../.env.local',
        ];
        foreach ($files as $path) {
            if (!is_file($path) || !is_readable($path)) {
                continue;
            }
            $contents = @file_get_contents($path);
            if ($contents === false || $contents === '') {
                continue;
            }
            $contents = str_replace("\0", '', $contents);
            if (strncmp($contents, "\xEF\xBB\xBF", 3) === 0) {
                $contents = substr($contents, 3);
            }
            foreach (preg_split('/\r\n|\r|\n/', $contents) ?: [] as $line) {
                $line = trim($line);
                if ($line === '' || $line[0] === '#') {
                    continue;
                }
                if (stripos($line, 'export ') === 0) {
                    $line = trim(substr($line, 7));
                }
                [$key, $value] = array_pad(explode('=', $line, 2), 2, '');
                $key = trim($key);
                $value = trim($value);
                if ($value !== '' && (($value[0] === '"' && substr($value, -1) === '"') || ($value[0] === "'" && substr($value, -1) === "'"))) {
                    $value = substr($value, 1, -1);
                }
                if ($key === '') {
                    continue;
                }
                $cache[$key][] = $value;
            }
        }
        return $cache;
    }
}

if (!function_exists('isnm_db_candidate_users')) {
    /**
     * Build every plausible MySQL username for a given configured user.
     * cPanel/WHM prefixes database users with the hosting account name
     * (e.g. account "igangaschool" + user "system" => "igangaschool_system").
     * If a site was migrated between hosts the stored username may be missing
     * or have the wrong prefix. We try the obvious variants so a single stale
     * value should not block a valid connection.
     */
    function isnm_db_candidate_users(string $user, string $db): array {
        $user = trim($user);
        $out = [];
        if ($user === '') {
            return $out;
        }
        $out[] = $user;
        $out[] = $db; // cPanel often names the DB user the same as the DB.

        // Derive plausible cPanel account prefixes from the username and DB name.
        $prefixes = [];
        foreach ([$user, $db] as $seed) {
            $seed = trim((string) $seed, '_');
            if ($seed === '') continue;
            $parts = explode('_', $seed);
            if (count($parts) > 1) {
                // "igangaschool_system" => "igangaschool"
                $prefixes[] = $parts[0];
            }
            // The whole DB name is itself a very common username on cPanel.
            if (!empty($seed) && $seed !== $user) {
                $out[] = $seed;
            }
        }
        // Extra account prefixes are configurable (comma separated) and always
        // include the known ISNM hosting account prefix. This lets a migrated
        // site find "igangaschoolofl_system" even when .env still says
        // "igangaschool_system".
        $configuredPrefixes = array_filter(array_map('trim', explode(',', (string) isnm_env('DB_ACCOUNT_PREFIXES', ''))));
        foreach ($configuredPrefixes as $p) $prefixes[] = $p;
        $prefixes[] = 'igangaschoolofl';

        foreach (array_unique($prefixes) as $prefix) {
            $prefix = trim((string) $prefix, '_');
            if ($prefix === '' || $prefix === $user) continue;
            // prefix + "_" + the last segment of the user (e.g. "system")
            $segments = explode('_', $user);
            $tail = end($segments);
            if ($tail !== '' && $tail !== $prefix) {
                $out[] = $prefix . '_' . $tail;
            }
            // prefix + "_" + the DB tail (e.g. "igangaschoolofl_system")
            $dbSegments = explode('_', trim($db, '_'));
            $dbTail = end($dbSegments);
            if ($dbTail !== '' && $dbTail !== $prefix) {
                $out[] = $prefix . '_' . $dbTail;
            }
            // prefix + "_" + full user (if user was unprefixed)
            if (strpos($user, $prefix . '_') !== 0) {
                $out[] = $prefix . '_' . $user;
            }
        }

        return array_values(array_unique(array_filter($out, static function ($u) {
            return $u !== '' && strcasecmp($u, 'root') !== 0;
        })));
    }
}

if (!function_exists('isnm_db_candidate_names')) {
    /** Plausible database names, including cPanel-prefixed variants. */
    function isnm_db_candidate_names(string $db, string $user = ''): array {
        $db = trim($db);
        $out = $db !== '' ? [$db] : [];
        $dbParts = $db !== '' ? explode('_', $db) : [];
        $dbTail = !empty($dbParts) ? end($dbParts) : '';
        $prefixes = [];
        foreach ([$db, $user] as $seed) {
            $seed = trim((string) $seed, '_');
            if ($seed === '') continue;
            $parts = explode('_', $seed);
            if (count($parts) > 1) {
                $prefixes[] = $parts[0];
            }
        }
        foreach (array_filter(array_map('trim', explode(',', (string) isnm_env('DB_ACCOUNT_PREFIXES', '')))) as $p) {
            $prefixes[] = $p;
        }
        $prefixes[] = 'igangaschoolofl';
        foreach (array_unique($prefixes) as $prefix) {
            if ($prefix !== '' && $dbTail !== '') {
                $out[] = $prefix . '_' . $dbTail;
            }
        }
        return array_values(array_unique(array_filter($out)));
    }
}

// Load order, lowest priority first. Later files override earlier ones, EXCEPT
// that keys provided by the real process environment are never overwritten.
//   1. .env.production Ã¢â‚¬â€ tracked defaults (safe fallback if .env is absent)
//   2. .env            Ã¢â‚¬â€ server/operator-specific values (wins over defaults)
//   3. .env.local      Ã¢â‚¬â€ local development only (wins over everything on disk)
// This guarantees the live host can override credentials by editing .env, and a
// stale committed .env.production can no longer break a correctly configured host.
if (is_file(__DIR__ . '/../.env.production')) {
    isnm_load_env(__DIR__ . '/../.env.production');
}
isnm_load_env(__DIR__ . '/../.env', true);
// .env.local is a LOCAL-DEVELOPMENT file. Never let it override live
// credentials, even if it was accidentally uploaded to the server.
$isnmAppEnv = strtolower((string) isnm_env('APP_ENV', 'production'));
if ($isnmAppEnv !== 'production' && is_file(__DIR__ . '/../.env.local')) {
    isnm_load_env(__DIR__ . '/../.env.local', true);
}

// â”€â”€ Auto-detect the project root from the actual script location â”€â”€
// The cookie path must be the project root (e.g. "/ISNM" or "/"), NOT the
// endpoint directory (e.g. "/api/auth"). Previous logic returned "/api/auth"
// for api/auth/login.php which scoped the session cookie away from
// /api/dashboard/* and broke authenticated dashboards.
if (!defined('APP_BASE_PATH')) {
    $scriptName = str_replace('\\', '/', (string) ($_SERVER['SCRIPT_NAME'] ?? '/'));
    $scriptDir  = rtrim(str_replace('\\', '/', dirname($scriptName)), '/');
    $markers = [
        '/api', '/app', '/dashboards', '/includes', '/config', '/cms',
        '/controllers', '/models', '/handlers', '/views', '/sql', '/logs',
        '/students_data', '/assets', '/student_panel', '/teacher_panel',
        '/admin_panel', '/owner_panel', '/payment_gateway', '/quality-assurance',
    ];
    $root = $scriptDir;
    foreach ($markers as $marker) {
        $pos = stripos($scriptDir, $marker);
        if ($pos !== false && strlen(substr($scriptDir, 0, $pos)) < strlen($root)) {
            $root = substr($scriptDir, 0, $pos);
        }
    }
    $root = rtrim($root, '/');
    define('APP_BASE_PATH', $root === '' ? '/' : $root);
}
if (!defined('SESSION_COOKIE_PATH')) {
    define('SESSION_COOKIE_PATH', APP_BASE_PATH);
}

// Secure local credentials override (gitignored). Allows host secrets without commits.
$isnmLocalCreds = [];
foreach ([__DIR__ . '/credentials.local.php', __DIR__ . '/credentials.production.php'] as $__credPath) {
    if (is_file($__credPath) && is_readable($__credPath)) {
        $__loaded = require $__credPath;
        if (is_array($__loaded)) { $isnmLocalCreds = array_merge($isnmLocalCreds, $__loaded); }
    }
}
if (!function_exists('isnm_cred')) {
    function isnm_cred(string $key, $default = null) {
        $env = isnm_env($key, null);
        if ($env !== null && $env !== '') {
            return $env;
        }
        global $isnmLocalCreds;
        if (is_array($isnmLocalCreds) && array_key_exists($key, $isnmLocalCreds) && $isnmLocalCreds[$key] !== '') {
            return $isnmLocalCreds[$key];
        }
        return $default;
    }
}

if (!defined('APP_DEBUG')) {
    define('APP_DEBUG', in_array(isnm_env('APP_DEBUG', 'false'), ['true', '1', 'yes'], true));
}
if (!defined('APP_ENV')) {
    define('APP_ENV', isnm_env('APP_ENV', 'production'));
}

if (!defined('DB_HOST')) {
    define('DB_HOST', isnm_env('DB_HOST', isnm_env('SYSTEM_DB_HOST', 'localhost')));
}
if (!defined('DB_PORT')) {
    define('DB_PORT', (int) isnm_env('DB_PORT', isnm_env('SYSTEM_DB_PORT', 3306)));
}
if (!defined('DB_CHARSET')) {
    define('DB_CHARSET', isnm_env('DB_CHARSET', 'utf8mb4'));
}

// Ã¢â€â‚¬Ã¢â€â‚¬ System database (igangaschool_system) Ã¢â€â‚¬Ã¢â€â‚¬
if (!defined('SYSTEM_DB_HOST')) {
    define('SYSTEM_DB_HOST', isnm_cred('SYSTEM_DB_HOST', DB_HOST));
}
if (!defined('SYSTEM_DB_PORT')) {
    define('SYSTEM_DB_PORT', (int) isnm_env('SYSTEM_DB_PORT', DB_PORT));
}
if (!defined('SYSTEM_DB_NAME')) {
    define('SYSTEM_DB_NAME', isnm_cred('SYSTEM_DB_NAME', 'igangaschool_system'));
}
if (!defined('SYSTEM_DB_USER')) {
    define('SYSTEM_DB_USER', isnm_cred('SYSTEM_DB_USER', SYSTEM_DB_NAME));
}
if (!defined('SYSTEM_DB_PASS')) {
    define('SYSTEM_DB_PASS', isnm_cred('SYSTEM_DB_PASS', ''));
}
if (!defined('SYSTEM_DB_CHARSET')) {
    define('SYSTEM_DB_CHARSET', isnm_env('SYSTEM_DB_CHARSET', DB_CHARSET));
}

// Ã¢â€â‚¬Ã¢â€â‚¬ Website database (igangaschool_website) Ã¢â€â‚¬Ã¢â€â‚¬
if (!defined('WEBSITE_DB_HOST')) {
    define('WEBSITE_DB_HOST', isnm_cred('WEBSITE_DB_HOST', DB_HOST));
}
if (!defined('WEBSITE_DB_PORT')) {
    define('WEBSITE_DB_PORT', (int) isnm_env('WEBSITE_DB_PORT', DB_PORT));
}
if (!defined('WEBSITE_DB_NAME')) {
    define('WEBSITE_DB_NAME', isnm_cred('WEBSITE_DB_NAME', 'igangaschool_website'));
}
if (!defined('WEBSITE_DB_USER')) {
    define('WEBSITE_DB_USER', isnm_cred('WEBSITE_DB_USER', WEBSITE_DB_NAME));
}
if (!defined('WEBSITE_DB_PASS')) {
    define('WEBSITE_DB_PASS', isnm_cred('WEBSITE_DB_PASS', ''));
}
if (!defined('WEBSITE_DB_CHARSET')) {
    define('WEBSITE_DB_CHARSET', isnm_env('WEBSITE_DB_CHARSET', DB_CHARSET));
}

// Ã¢â€â‚¬Ã¢â€â‚¬ Backward-compatibility aliases Ã¢â€â‚¬Ã¢â€â‚¬
// All legacy "department" databases now live inside igangaschool_system.
if (!defined('STUDENTS_DB_HOST')) define('STUDENTS_DB_HOST', SYSTEM_DB_HOST);
if (!defined('STUDENTS_DB_PORT')) define('STUDENTS_DB_PORT', SYSTEM_DB_PORT);
if (!defined('STUDENTS_DB_NAME')) define('STUDENTS_DB_NAME', SYSTEM_DB_NAME);
if (!defined('STUDENTS_DB_USER')) define('STUDENTS_DB_USER', SYSTEM_DB_USER);
if (!defined('STUDENTS_DB_PASS')) define('STUDENTS_DB_PASS', SYSTEM_DB_PASS);
if (!defined('STUDENTS_DB_CHARSET')) define('STUDENTS_DB_CHARSET', SYSTEM_DB_CHARSET);

if (!defined('STAFF_DB_HOST')) define('STAFF_DB_HOST', SYSTEM_DB_HOST);
if (!defined('STAFF_DB_PORT')) define('STAFF_DB_PORT', SYSTEM_DB_PORT);
if (!defined('STAFF_DB_NAME')) define('STAFF_DB_NAME', SYSTEM_DB_NAME);
if (!defined('STAFF_DB_USER')) define('STAFF_DB_USER', SYSTEM_DB_USER);
if (!defined('STAFF_DB_PASS')) define('STAFF_DB_PASS', SYSTEM_DB_PASS);
if (!defined('STAFF_DB_CHARSET')) define('STAFF_DB_CHARSET', SYSTEM_DB_CHARSET);

if (!defined('ICT_DB_HOST')) define('ICT_DB_HOST', SYSTEM_DB_HOST);
if (!defined('ICT_DB_PORT')) define('ICT_DB_PORT', SYSTEM_DB_PORT);
if (!defined('ICT_DB_NAME')) define('ICT_DB_NAME', SYSTEM_DB_NAME);
if (!defined('ICT_DB_USER')) define('ICT_DB_USER', SYSTEM_DB_USER);
if (!defined('ICT_DB_PASS')) define('ICT_DB_PASS', SYSTEM_DB_PASS);
if (!defined('ICT_DB_CHARSET')) define('ICT_DB_CHARSET', SYSTEM_DB_CHARSET);

if (!defined('PAYROLL_DB_HOST')) define('PAYROLL_DB_HOST', SYSTEM_DB_HOST);
if (!defined('PAYROLL_DB_PORT')) define('PAYROLL_DB_PORT', SYSTEM_DB_PORT);
if (!defined('PAYROLL_DB_NAME')) define('PAYROLL_DB_NAME', SYSTEM_DB_NAME);
if (!defined('PAYROLL_DB_USER')) define('PAYROLL_DB_USER', SYSTEM_DB_USER);
if (!defined('PAYROLL_DB_PASS')) define('PAYROLL_DB_PASS', SYSTEM_DB_PASS);
if (!defined('PAYROLL_DB_CHARSET')) define('PAYROLL_DB_CHARSET', SYSTEM_DB_CHARSET);

// Push notification VAPID key (empty = push notifications disabled)
if (!defined('VAPID_PUBLIC_KEY')) {
    define('VAPID_PUBLIC_KEY', isnm_env('VAPID_PUBLIC_KEY', ''));
}

if (!function_exists('isnm_mysqli_connect')) {
    function isnm_mysqli_connect(string $label, string $host, string $user, string $pass, string $db, int $port, string $charset) {
        // Connection cache Ã¢â‚¬â€ singleton per database
        static $connections = [];
        static $failed = []; // per-request negative cache to avoid repeated slow probes
        $cacheKey = $db;
        if (isset($failed[$cacheKey])) {
            return null;
        }
        if (isset($connections[$cacheKey]) && $connections[$cacheKey] instanceof mysqli) {
            try {
                if (@$connections[$cacheKey]->ping()) {
                    return $connections[$cacheKey];
                }
            } catch (\Throwable $e) { }
            unset($connections[$cacheKey]);
        }

        mysqli_report(MYSQLI_REPORT_OFF);
        $oldLevel = error_reporting(0);

        // Credentials are resolved from the environment AND from every env file.
        // No passwords are hard-coded. For each database we try ALL known
        // user/password pairs (configured value, DB_IGANGA_* overrides, and the
        // raw value from each of .env.production / .env / .env.local). This makes
        // login resilient: a stale value on one host can never block a valid
        // credential that exists in another source. Only real (non-root) users
        // with an explicitly supplied username are attempted.
        $aliasToBase = [
            'igangaschool_students'        => 'igangaschool_system',
            'igangaschool_staffs'          => 'igangaschool_system',
            'igangaschool_ict'             => 'igangaschool_system',
            'igangaschoolofl_students_db'  => 'igangaschool_system',
            'igangaschoolofl_staffs_db'    => 'igangaschool_system',
            'igangaschoolofl_ict'          => 'igangaschool_system',
            'igangaschoolofl_website_db'   => 'igangaschool_website',
        ];
        $baseDb = $aliasToBase[$db] ?? $db;

        $credPairKeys = [
            'igangaschool_system' => [
                ['SYSTEM_DB_USER', 'SYSTEM_DB_PASS'],
                ['DB_IGANGA_SYSTEM_USER', 'DB_IGANGA_SYSTEM_PASS'],
                ['DB_IGANGAOFL_SYSTEM_USER', 'DB_IGANGAOFL_SYSTEM_PASS'],
                ['DB_IGANGA_STUDENTS_USER', 'DB_IGANGA_STUDENTS_PASS'],
                ['DB_IGANGA_STAFFS_USER', 'DB_IGANGA_STAFFS_PASS'],
                ['DB_IGANGA_ICT_USER', 'DB_IGANGA_ICT_PASS'],
                // A single cPanel/MySQL user is frequently granted access to both
                // databases. If the system credentials are stale but the website
                // pair is valid, reusing it recovers login without data changes.
                ['WEBSITE_DB_USER', 'WEBSITE_DB_PASS'],
                ['DB_IGANGA_WEBSITE_USER', 'DB_IGANGA_WEBSITE_PASS'],
                ['DB_IGANGAOFL_WEBSITE_USER', 'DB_IGANGAOFL_WEBSITE_PASS'],
            ],
            'igangaschool_website' => [
                ['WEBSITE_DB_USER', 'WEBSITE_DB_PASS'],
                ['DB_IGANGA_WEBSITE_USER', 'DB_IGANGA_WEBSITE_PASS'],
                ['DB_IGANGAOFL_WEBSITE_USER', 'DB_IGANGAOFL_WEBSITE_PASS'],
                ['SYSTEM_DB_USER', 'SYSTEM_DB_PASS'],
                ['DB_IGANGA_SYSTEM_USER', 'DB_IGANGA_SYSTEM_PASS'],
                ['DB_IGANGAOFL_SYSTEM_USER', 'DB_IGANGAOFL_SYSTEM_PASS'],
            ],
        ];

        $rawPairs = []; // [ [user, pass], ... ]
        // 1. Configured/resolved credentials first.
        $rawPairs[] = [$user, $pass];

        // 2. Every value found in the env files (each file separately).
        $envFiles = isnm_env_file_values();
        foreach (($credPairKeys[$baseDb] ?? []) as [$uKey, $pKey]) {
            $users = $envFiles[$uKey] ?? [];
            $passes = $envFiles[$pKey] ?? [];
            foreach ($passes as $idx => $pVal) {
                $uVal = $users[$idx] ?? ($users[0] ?? '');
                if ($uVal !== '') {
                    $rawPairs[] = [$uVal, $pVal];
                }
            }
            // 3. Also the live process environment overrides, if present.
            $uEnv = isnm_env($uKey, null);
            $pEnv = isnm_env($pKey, null);
            if ($uEnv !== null && $uEnv !== '') {
                $rawPairs[] = [$uEnv, (string) ($pEnv ?? '')];
            }
        }

        $baseCreds = [];
        $seen = [];
        foreach ($rawPairs as [$u, $p]) {
            $u = trim((string) $u);
            if ($u === '' || strcasecmp($u, 'root') === 0) {
                continue; // never attempt root or empty username
            }
            $key = $u . '|' . (string) $p;
            if (isset($seen[$key])) {
                continue;
            }
            $seen[$key] = true;
            $baseCreds[] = ['user' => $u, 'pass' => (string) $p];
        }

        // Final safety net: the configured credential is always attempted.
        $safetyKey = $user . '|' . $pass;
        if ($user !== '' && strcasecmp($user, 'root') !== 0 && !isset($seen[$safetyKey])) {
            $baseCreds[] = ['user' => $user, 'pass' => $pass];
        }

        // Expand each credential into every plausible username variant
        // (handles cPanel account prefixes and migrated usernames).
        $credSet = [];
        $seenC = [];
        foreach ($baseCreds as $cred) {
            foreach (isnm_db_candidate_users($cred['user'], $db) as $candidateUser) {
                $key = $candidateUser . '|' . $cred['pass'];
                if (isset($seenC[$key])) {
                    continue;
                }
                $seenC[$key] = true;
                $credSet[] = ['user' => $candidateUser, 'pass' => $cred['pass']];
            }
        }

        $hosts = array_values(array_unique(array_filter([$host, '127.0.0.1', 'localhost'])));
        $ports = array_values(array_unique(array_filter([(int) $port, 3306])));
        $dbNames = isnm_db_candidate_names($db, $user);

        $attempts = 0;
        $maxAttempts = 120; // bound worst-case latency on shared hosting
        $stop = false;
        foreach ($credSet as $cred) {
            if ($stop) break;
            $u = $cred['user'];
            $p = $cred['pass'];
            foreach ($dbNames as $d) {
                if ($stop) break;
                $unknownDb = false;
                foreach ($hosts as $h) {
                    if ($stop) break;
                    $accessDenied = false;
                    foreach ($ports as $pt) {
                        if (++$attempts > $maxAttempts) { $stop = true; break; }
                        $pt = (int)$pt;
                        $conn = mysqli_init();
                        if (!$conn) { continue; }
                        @$conn->options(MYSQLI_OPT_CONNECT_TIMEOUT, 3);
                        try {
                            @$conn->real_connect($h, $u, $p, $d, $pt);
                        } catch (\Throwable $_) { }
                        if (!$conn->connect_errno) {
                            $conn->set_charset($charset);
                            $connections[$cacheKey] = $conn;
                            error_reporting($oldLevel);
                            return $conn;
                        }
                        $errText = (string) $conn->connect_error;
                        if (stripos($errText, 'access denied') !== false) $accessDenied = true;
                        if (stripos($errText, 'unknown database') !== false) $unknownDb = true;
                        try { $conn->close(); } catch (\Throwable $_) {}
                        $conn = null;
                    }
                    if ($accessDenied) break;
                }
                if ($unknownDb) continue;
            }
        }

        error_reporting($oldLevel);
        $failed[$cacheKey] = true;
        $detail = '';
        // Capture last mysqli connect error safely (no credentials).
        $lastErr = mysqli_connect_error();
        if ($lastErr) { $detail = ' (' . preg_replace('/\s+/', ' ', substr((string)$lastErr, 0, 160)) . ')'; }
        $msg = $label . ' DB Error: no connection could be established' . $detail;
        error_log($msg . ' [host=' . $host . ' port=' . $port . ' db=' . $db . ' user=' . $user . ']');
        $GLOBALS['isnm_last_db_error'] = $msg;
        return null;
    }
}

if (!function_exists('getSystemConnection')) {
    function getSystemConnection() {
        return isnm_mysqli_connect('System', SYSTEM_DB_HOST, SYSTEM_DB_USER, SYSTEM_DB_PASS, SYSTEM_DB_NAME, SYSTEM_DB_PORT, SYSTEM_DB_CHARSET);
    }
}

if (!function_exists('getWebsiteConnection')) {
    function getWebsiteConnection() {
        return isnm_mysqli_connect('Website', WEBSITE_DB_HOST, WEBSITE_DB_USER, WEBSITE_DB_PASS, WEBSITE_DB_NAME, WEBSITE_DB_PORT, WEBSITE_DB_CHARSET);
    }
}

// Ã¢â‚¬â€Ã¢â‚¬â€ Backward-compatibility connection functions for legacy callers Ã¢â‚¬â€Ã¢â‚¬â€
if (!function_exists('getStudentsConnection')) {
    function getStudentsConnection() {
        return getSystemConnection();
    }
}

if (!function_exists('getStaffConnection')) {
    function getStaffConnection() {
        return getSystemConnection();
    }
}

if (!function_exists('getICTConnection')) {
    function getICTConnection() {
        return getSystemConnection();
    }
}

if (!function_exists('getPayrollDBName')) {
    function getPayrollDBName(): string {
        return PAYROLL_DB_NAME;
    }
}

if (!function_exists('getPayrollConnection')) {
    function getPayrollConnection() {
        return getSystemConnection();
    }
}

if (!function_exists('getDatabaseConnection')) {
    function getDatabaseConnection($database) {
        $map = [
            'staffs'   => 'getSystemConnection',
            'students' => 'getSystemConnection',
            'system'   => 'getSystemConnection',
            'website'  => 'getWebsiteConnection',
            'ict'      => 'getSystemConnection',
            'payroll'  => 'getSystemConnection',
        ];
        $func = $map[$database] ?? 'getSystemConnection';
        return function_exists($func) ? $func() : null;
    }
}

if (!function_exists('getConnection')) {
    function getConnection() {
        return getSystemConnection();
    }
}

if (!function_exists('closeConnection')) {
    function closeConnection($conn) {
        // Intentionally a no-op: all get*Connection() functions return
        // shared/cached DatabaseConnection singletons. Closing one here
        // destroys it for every other caller in the same request, causing
        // "MySQL server has gone away" fatal errors.
        // PHP closes persistent connections at shutdown automatically.
    }
}

if (!function_exists('executePrepared')) {
    function executePrepared($conn, $query, $types, $params) {
        try {
            $stmt = $conn->prepare($query);
            if (!$stmt) {
                throw new Exception('Prepare failed: ' . $conn->error);
            }

            if (!empty($params)) {
                $stmt->bind_param($types, ...$params);
            }

            if (!$stmt->execute()) {
                throw new Exception('Execute failed: ' . $stmt->error);
            }

            return $stmt;
        } catch (\Throwable $e) {
            error_log('Query Error: ' . $e->getMessage());
            throw $e;
        }
    }
}

if (!function_exists('isnm_student_creation_allowed')) {
    /**
     * Canonical policy: which staff roles may create student portal accounts.
     * Admin, secretary, academic registrar and ICT roles are explicitly allowed.
     */
    function isnm_student_creation_allowed($role) {
        $normalized = trim(preg_replace('/\s+/', ' ', strtolower(preg_replace('/[^a-z0-9]+/i', ' ', trim((string) $role)))));
        if ($normalized === '') return false;
        $allowed = [
            'director general', 'chief executive officer', 'ceo',
            'system administrator', 'system admin', 'admin', 'administrator',
            'school secretary', 'secretary', 'academic registrar', 'registrar',
            'director admissions', 'admissions officer', 'admissions clerk', 'admissions',
            'director ict', 'ict officer', 'computer department', 'computer lab manager',
            'school principal', 'principal', 'deputy principal',
            'director academics', 'hr manager', 'school bursar', 'bursar',
        ];
        foreach ($allowed as $item) {
            if ($normalized === $item || strpos($normalized, $item) !== false) return true;
        }
        return false;
    }
}

if (!function_exists('validateIndexNumber')) {
    function validateIndexNumber($index_number) {
        if (empty($index_number)) return false;
        return strlen($index_number) >= 5;
    }
}

if (!function_exists('studentExistsByIndexNumber')) {
    function studentExistsByIndexNumber($indexNumber) {
        $conn = getStudentsConnection();
        if (!$conn) return false;

        $stmt = $conn->prepare('SELECT id FROM students WHERE index_number = ? OR student_number = ? LIMIT 1');
        if (!$stmt) return false;
        $stmt->bind_param('ss', $indexNumber, $indexNumber);
        if (!$stmt->execute()) { error_log('$stmt execute failed: ' . ($stmt->error ?? 'unknown')); };
        $result = $stmt->get_result();
        $exists = $result && $result->num_rows > 0;
        $stmt->close();

        return $exists;
    }
}

if (!function_exists('isnm_generate_student_index')) {
    /**
     * Generate a unique student index number in the form ISNM/YYYY/NNNN.
     * Used by every staff role that can create a student portal account.
     */
    function isnm_generate_student_index($conn = null, $year = null) {
        $conn = $conn ?: getStudentsConnection();
        $year = $year ?: date('Y');
        $prefix = 'ISNM/' . $year . '/';
        $next = 1;
        if ($conn) {
            $like = $prefix . '%';
            $stmt = $conn->prepare('SELECT index_number FROM students WHERE index_number LIKE ?');
            if ($stmt) {
                $stmt->bind_param('s', $like);
                if ($stmt->execute()) {
                    $result = $stmt->get_result();
                    if ($result) {
                        while ($row = $result->fetch_assoc()) {
                            $suffix = (int) substr((string) $row['index_number'], strlen($prefix));
                            if ($suffix >= $next) $next = $suffix + 1;
                        }
                    }
                }
                $stmt->close();
            }
        }
        $index = $prefix . str_pad((string) $next, 4, '0', STR_PAD_LEFT);
        $guard = 0;
        while (studentExistsByIndexNumber($index) && $guard < 100) {
            $index = $prefix . str_pad((string) (++$next), 4, '0', STR_PAD_LEFT);
            $guard++;
        }
        return $index;
    }
}

if (!function_exists('userExistsByEmail')) {
    function userExistsByEmail($email) {
        $conn = getStaffConnection();
        if (!$conn) return false;

        $stmt = $conn->prepare('SELECT id FROM staff WHERE email = ? LIMIT 1');
        if (!$stmt) return false;
        $stmt->bind_param('s', $email);
        if (!$stmt->execute()) { error_log('$stmt execute failed: ' . ($stmt->error ?? 'unknown')); };
        $result = $stmt->get_result();
        $exists = $result && $result->num_rows > 0;
        $stmt->close();

        return $exists;
    }
}

if (!function_exists('sanitizeInput')) {
    function sanitizeInput($input) {
        return htmlspecialchars(trim((string) $input), ENT_QUOTES, 'UTF-8');
    }
}

if (!function_exists('validateEmail')) {
    function validateEmail($email) {
        return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
    }
}

if (!function_exists('validatePhone')) {
    function validatePhone($phone) {
        $clean_phone = preg_replace('/[^0-9]/', '', (string) $phone);

        if (strlen($clean_phone) === 10 && preg_match('/^0[7]\d{8}$/', $clean_phone)) {
            return true;
        } elseif (strlen($clean_phone) === 12 && preg_match('/^256[7]\d{8}$/', $clean_phone)) {
            return true;
        } elseif (strlen($clean_phone) === 9 && preg_match('/^7\d{8}$/', $clean_phone)) {
            return true;
        }

        return false;
    }
}

if (!function_exists('validatePhoneLenient')) {
    function validatePhoneLenient($phone) {
        $clean = preg_replace('/[^0-9]/', '', (string) $phone);
        return strlen($clean) >= 9;
    }
}

if (!function_exists('isnm_fetch_all')) {
    function isnm_fetch_all($result) {
        if (!$result) return [];
        if (method_exists($result, 'fetch_all')) {
            return $result->fetch_all(MYSQLI_ASSOC);
        }
        $rows = [];
        while ($row = $result->fetch_assoc()) {
            $rows[] = $row;
        }
        return $rows;
    }
}
?>

