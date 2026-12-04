<?php
ini_set('display_errors', '1');
error_reporting(E_ALL);
require __DIR__ . '/includes/bootstrap.php';
require __DIR__ . '/includes/EnterpriseAuth.php';
$auth = EnterpriseAuth::getInstance();
echo 'DEBUG_OK_INSTANCE';
