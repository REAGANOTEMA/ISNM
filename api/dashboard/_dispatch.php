<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/EnterpriseAuth.php';
require_once __DIR__ . '/../modules/dashboard.php';

$action = preg_replace('/[^a-zA-Z0-9_]/', '', $_GET['__route'] ?? basename($_SERVER['SCRIPT_NAME'], '.php'));
$handler = new Api_Dashboard(EnterpriseAuth::getInstance());
if (!method_exists($handler, $action)) { Response::notFound("Dashboard endpoint not found"); }
try { $handler->$action(); }
catch (Throwable $e) { error_log('[API dashboard/'.$action.'] '.$e->getMessage()); Response::error('Internal server error', 500); }
