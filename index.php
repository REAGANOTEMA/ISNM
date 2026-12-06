<?php
// Frontend entry: redirect to the React + TypeScript SPA (built in /app).
// PHP remains the backend (API/endpoints). This removes the legacy PHP frontend.
$script = str_replace('\\', '/', $_SERVER['SCRIPT_NAME'] ?? '/index.php');
$base = rtrim(str_replace('\\', '/', dirname($script)), '/');
$appBase = ($base === '' || $base === '.') ? '/app/' : $base . '/app/';

$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$prefix = ($base === '' || $base === '.') ? '' : $base;
$path = $uri;
if ($prefix !== '' && strpos($uri, $prefix) === 0) {
    $path = substr($uri, strlen($prefix));
}
$path = '/' . ltrim((string)$path, '/');

// Send root/index to the built SPA. Deep links fall back to SPA root (clean URLs
// are handled by .htaccess rewrite where available).
$target = $appBase;
$qs = $_SERVER['QUERY_STRING'] ?? '';
if ($qs !== '' && $path !== '/' && strcasecmp($path, '/index.php') !== 0) {
    // preserve query on non-root redirects
}
header('Location: ' . $target, true, 302);
header('Content-Type: text/html; charset=UTF-8');
echo '<!doctype html><meta http-equiv="refresh" content="0;url=' . htmlspecialchars($target, ENT_QUOTES, 'UTF-8') . '">';
exit;
