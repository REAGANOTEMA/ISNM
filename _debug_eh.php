<?php
ini_set('display_errors', '1');
error_reporting(E_ALL);
require __DIR__ . '/includes/ErrorHandler.php';
echo ' EH=' . (class_exists('ErrorHandler', false) ? 'yes' : 'no') . ' ';
require __DIR__ . '/includes/error_handler.php';
echo ' LOWER_OK';
