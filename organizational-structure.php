<?php /* FRONTEND-SPA-REDIRECT: legacy PHP frontend preserved below; public users go to React SPA. */
if (!isset($_GET['legacy'])) {
    $script = str_replace('\\','/', $_SERVER['SCRIPT_NAME'] ?? '/index.php');
    $base = rtrim(str_replace('\\','/', dirname($script)), '/');
    $app = ($base === '' || $base === '.') ? '/app/' : $base . '/app/';
    $target = rtrim($app,'/') . '/organizational-structure';
    header('Location: ' . $target, true, 302);
    exit;
}
?>
<?php
// Legacy URL â€” use the main organogram page
header('Location: organogram.php', true, 301);
exit;

