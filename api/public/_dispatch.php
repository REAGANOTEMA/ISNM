<?php
/**
 * Fallback dispatcher for direct /api/public/{action}.php access (no rewrite needed).
 */
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/EnterpriseAuth.php';
require_once __DIR__ . '/../modules/public.php';

$action = preg_replace('/[^a-zA-Z0-9_]/', '', $_GET['__route'] ?? basename($_SERVER['SCRIPT_NAME'], '.php'));
$map = [
    'home' => 'home',
    'programs' => 'programs',
    'news' => 'newsList',
    'newsList' => 'newsList',
    'announcements' => 'announcements',
    'events' => 'eventsList',
    'eventsList' => 'eventsList',
    'testimonials' => 'testimonialsList',
    'testimonialsList' => 'testimonialsList',
    'faqs' => 'faqs',
    'social' => 'social',
    'page' => 'page',
    'contact' => 'contact',
];
$method = $map[$action] ?? $action;
$handler = new Api_Public(EnterpriseAuth::getInstance());
if (!method_exists($handler, $method)) {
    Response::notFound("Public endpoint not found");
}
try { $handler->$method(); }
catch (Throwable $e) { error_log('[API public/'.$action.'] '.$e->getMessage()); Response::error('Internal server error', 500); }
