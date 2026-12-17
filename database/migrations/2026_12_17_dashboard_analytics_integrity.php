<?php
/**
 * ISNM versioned migration - 2026_12_17_dashboard_analytics_integrity
 * Additive only. No DROP/TRUNCATE.
 * Run: php database/migrations/2026_12_17_dashboard_analytics_integrity.php
 */
require_once __DIR__ . '/../../config/database.php';
mysqli_report(MYSQLI_REPORT_OFF);

function mlog($m){ echo '['.date('H:i:s').'] '.$m.PHP_EOL; }
function table_exists($db,$name){ $r=$db->query("SHOW TABLES LIKE '".$db->real_escape_string($name)."'"); return $r && $r->num_rows>0; }
function col_exists($db,$table,$col){ if(!table_exists($db,$table)) return false; $r=$db->query("SHOW COLUMNS FROM `$table` LIKE '".$db->real_escape_string($col)."'"); return $r && $r->num_rows>0; }
function add_col($db,$table,$col,$def){ if(!table_exists($db,$table) || col_exists($db,$table,$col)) return; if($db->query("ALTER TABLE `$table` ADD COLUMN `$col` $def")) mlog("added $table.$col"); else mlog("err $table.$col: ".$db->error); }
function add_idx($db,$table,$name,$cols){ if(!table_exists($db,$table)) return; $r=$db->query("SHOW INDEX FROM `$table` WHERE Key_name='".$db->real_escape_string($name)."'"); if($r && $r->num_rows>0) return; if($db->query("ALTER TABLE `$table` ADD INDEX `$name` ($cols)")) mlog("idx $table.$name"); else mlog("idx err $table.$name: ".$db->error); }

$db = getSystemConnection();
if(!$db){ mlog('NO DB'); exit(1); }
$web = getWebsiteConnection();

$tables = [
"CREATE TABLE IF NOT EXISTS api_tokens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  staff_id INT NULL,
  token_hash VARCHAR(128) NOT NULL,
  token_type VARCHAR(40) NOT NULL DEFAULT 'api',
  scopes TEXT NULL,
  expires_at DATETIME NULL,
  last_used_at DATETIME NULL,
  revoked_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_api_token_hash (token_hash),
  KEY idx_api_tokens_user (user_id),
  KEY idx_api_tokens_staff (staff_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
"CREATE TABLE IF NOT EXISTS system_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(120) NOT NULL,
  setting_value TEXT NULL,
  setting_group VARCHAR(80) NULL,
  description VARCHAR(255) NULL,
  updated_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_system_setting_key (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
"CREATE TABLE IF NOT EXISTS audit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  actor_name VARCHAR(150) NULL,
  action VARCHAR(120) NOT NULL,
  module VARCHAR(120) NULL,
  record_type VARCHAR(120) NULL,
  record_id VARCHAR(80) NULL,
  description TEXT NULL,
  ip_address VARCHAR(64) NULL,
  user_agent VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY idx_audit_action (action),
  KEY idx_audit_module (module),
  KEY idx_audit_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
"CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  staff_id INT NULL,
  student_id INT NULL,
  title VARCHAR(255) NOT NULL DEFAULT '',
  message TEXT NULL,
  type VARCHAR(60) NOT NULL DEFAULT 'general',
  priority VARCHAR(30) NOT NULL DEFAULT 'normal',
  audience VARCHAR(60) NOT NULL DEFAULT 'all',
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  read_at DATETIME NULL,
  link_url VARCHAR(255) NULL,
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_notifications_user (user_id),
  KEY idx_notifications_staff (staff_id),
  KEY idx_notifications_student (student_id),
  KEY idx_notifications_read (is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
"CREATE TABLE IF NOT EXISTS user_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  session_token VARCHAR(191) NOT NULL,
  ip_address VARCHAR(64) NULL,
  user_agent VARCHAR(255) NULL,
  expires_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_activity DATETIME NULL,
  UNIQUE KEY uniq_user_session_token (session_token),
  KEY idx_user_sessions_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
"CREATE TABLE IF NOT EXISTS staff_login_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  staff_id INT NOT NULL,
  session_token VARCHAR(191) NOT NULL,
  ip_address VARCHAR(64) NULL,
  user_agent VARCHAR(255) NULL,
  expires_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_activity DATETIME NULL,
  UNIQUE KEY uniq_staff_session_token (session_token),
  KEY idx_staff_sessions_staff (staff_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
"CREATE TABLE IF NOT EXISTS analytics_snapshots (
  id INT AUTO_INCREMENT PRIMARY KEY,
  snapshot_date DATE NOT NULL,
  module VARCHAR(80) NOT NULL,
  metric_key VARCHAR(120) NOT NULL,
  metric_value DECIMAL(18,2) NOT NULL DEFAULT 0,
  dimension_key VARCHAR(120) NULL,
  dimension_value VARCHAR(191) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_analytics_snapshot (snapshot_date,module,metric_key,dimension_key,dimension_value),
  KEY idx_analytics_module_date (module,snapshot_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
];

foreach($tables as $sql){
  if($db->query($sql)) { preg_match('/TABLE IF NOT EXISTS\s+`?([a-zA-Z0-9_]+)`?/i',$sql,$m); mlog('table ready: '.($m[1]??'unknown')); }
  else { mlog('table err: '.$db->error); }
}

add_col($db,'students','login_attempts',"INT NOT NULL DEFAULT 0");
add_col($db,'students','locked_until',"DATETIME NULL");
add_col($db,'students','last_login',"DATETIME NULL");
add_col($db,'students','is_first_login',"TINYINT(1) NOT NULL DEFAULT 0");
add_col($db,'students','password_changed',"TINYINT(1) NOT NULL DEFAULT 0");
add_col($db,'staff','login_attempts',"INT NOT NULL DEFAULT 0");
add_col($db,'staff','locked_until',"DATETIME NULL");
add_col($db,'staff','last_login',"DATETIME NULL");
add_col($db,'staff','reset_token',"VARCHAR(191) NULL");
add_col($db,'staff','reset_expiry',"DATETIME NULL");
add_col($db,'staff_notifications','staff_id',"INT NULL");
add_col($db,'staff_notifications','is_read',"TINYINT(1) NOT NULL DEFAULT 0");
add_col($db,'student_notifications','is_read',"TINYINT(1) NOT NULL DEFAULT 0");
add_col($db,'notifications','is_read',"TINYINT(1) NOT NULL DEFAULT 0");
add_col($db,'payments','amount_received',"DECIMAL(12,2) NOT NULL DEFAULT 0.00");
add_col($db,'payments','payment_date',"DATE NULL");
add_col($db,'student_invoices','net_amount',"DECIMAL(12,2) NOT NULL DEFAULT 0.00");
add_col($db,'student_invoices','amount_paid',"DECIMAL(12,2) NOT NULL DEFAULT 0.00");
add_col($db,'student_invoices','balance',"DECIMAL(12,2) NOT NULL DEFAULT 0.00");
add_col($db,'student_invoices','status',"VARCHAR(40) NULL");
add_col($db,'students','created_at',"TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP");
add_col($db,'student_applications','created_at',"TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP");
add_col($db,'student_applications','status',"VARCHAR(40) NULL");
add_col($db,'staff','status',"VARCHAR(40) NULL");
add_col($db,'staff','is_active',"TINYINT(1) NOT NULL DEFAULT 1");
add_col($db,'student_login_attempts','action',"VARCHAR(60) NOT NULL DEFAULT 'login'");
add_col($db,'student_login_attempts','student_index_number',"VARCHAR(80) NULL");
add_col($db,'student_login_attempts','created_at',"TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP");

add_idx($db,'payments','idx_payments_date','payment_date');
add_idx($db,'payments','idx_payments_status_date','status,payment_date');
add_idx($db,'student_invoices','idx_invoices_status_balance','status,balance');
add_idx($db,'student_invoices','idx_invoices_due','due_date');
add_idx($db,'students','idx_students_status_created','status,created_at');
add_idx($db,'student_applications','idx_applications_status_created','status,created_at');
add_idx($db,'staff','idx_staff_status','status');

if ($web instanceof mysqli) {
  $wsql = "CREATE TABLE IF NOT EXISTS contact_submissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NULL,
    email VARCHAR(150) NULL,
    phone VARCHAR(60) NULL,
    subject VARCHAR(255) NULL,
    message TEXT NULL,
    status VARCHAR(40) NOT NULL DEFAULT 'new',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
  if($web->query($wsql)) mlog('website table ready: contact_submissions'); else mlog('website err: '.$web->error);
  add_idx($web,'contact_submissions','idx_contact_created','created_at');
}

mlog('migration complete');
