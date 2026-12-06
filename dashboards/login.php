<?php
// Compatibility entry: redirect to the main staff/management login.
$target = '../staff-login.php';
if (!empty($_SERVER['QUERY_STRING'])) { $target .= '?' . $_SERVER['QUERY_STRING']; }
header('Location: ' . $target, true, 302);
exit;
