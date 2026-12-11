<?php
/**
 * ISNM Centralized API Router
 * Single entry point for all AJAX requests.
 * Route: /api/{module}/{action}
 *
 * Every endpoint returns standardized JSON via Response class.
 */
require_once __DIR__ . '/../includes/bootstrap.php';
require_once __DIR__ . '/../includes/EnterpriseAuth.php';

$allowedOrigins = ['http://localhost', 'http://localhost:3000', 'http://127.0.0.1'];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$isHttps = (!empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off')
    || (strtolower((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https');
$selfScheme = $isHttps ? 'https' : 'http';
if (in_array($origin, $allowedOrigins)) {
    header('Access-Control-Allow-Origin: ' . $origin);
} elseif ($origin === '') {
    header('Access-Control-Allow-Origin: ' . ($_SERVER['SERVER_NAME'] ? ($selfScheme . '://' . $_SERVER['SERVER_NAME']) : ''));
}
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$auth = EnterpriseAuth::getInstance();

// Parse route: /api/{module}/{action} (also supports ?route=module/action and PATH_INFO)
$requestUri = $_SERVER['REQUEST_URI'] ?? '';
$basePath = rtrim(str_replace('\\','/', dirname($_SERVER['SCRIPT_NAME'] ?? '')), '/');
$route = (string)($_GET['route'] ?? $_GET['__route'] ?? '');
if ($route === '') {
    $path = (string)parse_url($requestUri, PHP_URL_PATH);
    $route = str_replace($basePath, '', $path);
}
if ($route === '' && !empty($_SERVER['PATH_INFO'])) {
    $route = (string)$_SERVER['PATH_INFO'];
}
$route = trim(str_replace('\\','/', $route), '/');
if (stripos($route, 'index.php/') === 0) { $route = substr($route, strlen('index.php/')); }
if (strtolower($route) === 'index.php') { $route = ''; }

$parts = explode('/', $route, 2);
$module = preg_replace('/[^a-z0-9_-]/i', '', $parts[0] ?? '');
$action = preg_replace('/[^a-z0-9_]/i', '', $parts[1] ?? 'index');
if (!$module) {
    Response::error('No module specified', 400);
}

$handlerFile = __DIR__ . '/modules/' . $module . '.php';
if (!file_exists($handlerFile)) {
    Response::notFound("API module '$module' not found");
}

require_once $handlerFile;

$handlerClass = 'Api_' . str_replace('-', '_', ucwords($module, '-'));
if (!class_exists($handlerClass)) {
    Response::notFound("Handler class '$handlerClass' not found in module '$module'");
}

$handler = new $handlerClass($auth);

if (!method_exists($handler, $action)) {
    Response::notFound("Action '$action' not found in module '$module'");
}

try {
    $handler->$action();
} catch (Throwable $e) {
    error_log("[API] {$e->getMessage()} in {$e->getFile()}:{$e->getLine()}");
    Response::error('Internal server error', 500);
}
