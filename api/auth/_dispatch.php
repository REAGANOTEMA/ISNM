<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/EnterpriseAuth.php';
require_once __DIR__ . '/../modules/auth.php';

$action = preg_replace('/[^a-zA-Z0-9_]/', '', $_GET['__route'] ?? basename($_SERVER['SCRIPT_NAME'], '.php'));
$handler = new Api_Auth(EnterpriseAuth::getInstance());
if (!method_exists($handler, $action)) { Response::notFound("Auth endpoint not found"); }
try { $handler->$action(); }
catch (Throwable $e) { error_log('[API auth/'.$action.'] '.$e->getMessage()); Response::error('Internal server error', 500); }
