<?php
// Admin-only DB connectivity check. CLI or localhost only. No secrets printed.
$isCli = (PHP_SAPI === 'cli');
$addr = $_SERVER['REMOTE_ADDR'] ?? '';
$isLocal = in_array($addr, ['127.0.0.1', '::1', ''], true);
if (!$isCli && !$isLocal) { http_response_code(403); header('Content-Type: application/json'); echo json_encode(['success'=>false,'message'=>'Forbidden']); exit; }
header('Content-Type: application/json');
require_once __DIR__ . '/config/database.php';
$out = ['success'=>true,'checks'=>[]];
foreach ([['system','getSystemConnection','SYSTEM_DB_NAME','SYSTEM_DB_USER','SYSTEM_DB_HOST'],['website','getWebsiteConnection','WEBSITE_DB_NAME','WEBSITE_DB_USER','WEBSITE_DB_HOST']] as $d) {
    [$name,$fn,$dbConst,$userConst,$hostConst] = $d;
    $item = ['name'=>$name,'db'=>defined($dbConst)?constant($dbConst):null,'user'=>defined($userConst)?constant($userConst):null,'host'=>defined($hostConst)?constant($hostConst):null];
    $t0 = microtime(true);
    $conn = function_exists($fn) ? $fn() : null;
    $item['connected'] = (bool)$conn;
    $item['ms'] = (int)round((microtime(true)-$t0)*1000);
    if ($conn) {
        $r = @$conn->query('SELECT 1 AS ok');
        $item['query'] = (bool)$r;
        $r2 = @$conn->query("SHOW TABLES");
        $item['tables'] = $r2 ? $r2->num_rows : 0;
    } else {
        $item['error'] = $GLOBALS['isnm_last_db_error'] ?? 'unknown';
        // redact any password-looking content
        $item['error'] = preg_replace('/(pass(word)?\s*[:=]\s*)\S+/i', '$1[REDACTED]', (string)$item['error']);
    }
    $out['checks'][] = $item;
}
echo json_encode($out, JSON_PRETTY_PRINT);
