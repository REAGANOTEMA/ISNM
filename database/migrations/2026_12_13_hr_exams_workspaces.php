<?php
/**
 * ISNM versioned migration - 2026_12_13_hr_exams_workspaces
 *
 * Additive only: CREATE TABLE IF NOT EXISTS + index checks.
 * Guarantees the HR and Examinations React workspaces have every table they
 * read/write. Safe to run repeatedly.
 *
 * Run: php database/migrations/2026_12_13_hr_exams_workspaces.php
 */
require_once __DIR__ . '/../../config/database.php';

mysqli_report(MYSQLI_REPORT_OFF);

function hx_log($m) { echo '[' . date('H:i:s') . '] ' . $m . PHP_EOL; }

function hx_table($conn, $sql, $name) {
    if ($conn->query($sql)) {
        hx_log("table ready: $name");
    } else {
        hx_log("ERROR table $name: " . $conn->error);
    }
}

function hx_index($conn, $table, $index, $cols) {
    $db = $conn->query('SELECT DATABASE() AS d')->fetch_assoc()['d'];
    $stmt = $conn->prepare('SELECT COUNT(*) FROM information_schema.statistics WHERE table_schema=? AND table_name=? AND index_name=?');
    if (!$stmt) return;
    $stmt->bind_param('sss', $db, $table, $index);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_row();
    $stmt->close();
    if ((int)($row[0] ?? 0) > 0) return;
    if ($conn->query("ALTER TABLE `$table` ADD INDEX `$index` ($cols)")) {
        hx_log("index added: $table.$index");
    } else {
        hx_log("ERROR index $table.$index: " . $conn->error);
    }
}

$db = getSystemConnection();
if (!$db) {
    hx_log('NO CONNECTION');
    exit(1);
}
hx_log('Database: ' . $db->query('SELECT DATABASE() AS d')->fetch_assoc()['d']);

hx_table($db, "CREATE TABLE IF NOT EXISTS `leave_requests` (
    `id` INT(11) NOT NULL AUTO_INCREMENT,
    `staff_id` INT(11) NOT NULL,
    `leave_type_id` INT(11) NOT NULL,
    `start_date` DATE NOT NULL,
    `end_date` DATE NOT NULL,
    `reason` TEXT DEFAULT NULL,
    `status` VARCHAR(30) NOT NULL DEFAULT 'pending',
    `reviewed_by` INT(11) DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4", 'leave_requests');
hx_index($db, 'leave_requests', 'idx_leave_staff', '`staff_id`');
hx_index($db, 'leave_requests', 'idx_leave_status', '`status`');

hx_table($db, "CREATE TABLE IF NOT EXISTS `staff_attendance` (
    `id` INT(11) NOT NULL AUTO_INCREMENT,
    `staff_id` INT(11) NOT NULL,
    `date` DATE NOT NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'Present',
    `time_in` TIME DEFAULT NULL,
    `time_out` TIME DEFAULT NULL,
    `remarks` VARCHAR(255) DEFAULT NULL,
    `recorded_by` INT(11) DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4", 'staff_attendance');
hx_index($db, 'staff_attendance', 'idx_att_staff_date', '`staff_id`, `date`');
hx_index($db, 'staff_attendance', 'idx_att_date', '`date`');

hx_table($db, "CREATE TABLE IF NOT EXISTS `exam_schedules` (
    `id` INT(11) NOT NULL AUTO_INCREMENT,
    `exam_id` INT(11) NOT NULL,
    `date` DATE NOT NULL,
    `start_time` TIME DEFAULT NULL,
    `end_time` TIME DEFAULT NULL,
    `room` VARCHAR(120) DEFAULT NULL,
    `invigilator_id` INT(11) DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4", 'exam_schedules');
hx_index($db, 'exam_schedules', 'idx_sched_exam', '`exam_id`');
hx_index($db, 'exam_schedules', 'idx_sched_date', '`date`');

hx_table($db, "CREATE TABLE IF NOT EXISTS `result_publications` (
    `id` INT(11) NOT NULL AUTO_INCREMENT,
    `academic_year` VARCHAR(20) NOT NULL,
    `semester` VARCHAR(30) DEFAULT NULL,
    `published_by` INT(11) DEFAULT NULL,
    `published_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `status` VARCHAR(30) NOT NULL DEFAULT 'published',
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4", 'result_publications');
hx_index($db, 'result_publications', 'idx_pub_year', '`academic_year`');

hx_table($db, "CREATE TABLE IF NOT EXISTS `exams` (
    `id` INT(11) NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(200) NOT NULL,
    `type` VARCHAR(40) DEFAULT NULL,
    `subject_id` INT(11) DEFAULT NULL,
    `class_id` INT(11) DEFAULT NULL,
    `date` DATE DEFAULT NULL,
    `duration` INT(11) DEFAULT NULL,
    `total_marks` INT(11) DEFAULT NULL,
    `passing_marks` INT(11) DEFAULT NULL,
    `term` VARCHAR(40) DEFAULT NULL,
    `academic_year` VARCHAR(20) DEFAULT NULL,
    `status` VARCHAR(30) DEFAULT 'scheduled',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4", 'exams');

hx_table($db, "CREATE TABLE IF NOT EXISTS `exam_results` (
    `id` INT(11) NOT NULL AUTO_INCREMENT,
    `exam_id` INT(11) NOT NULL,
    `student_id` INT(11) NOT NULL DEFAULT 0,
    `marks_obtained` DECIMAL(6,2) DEFAULT NULL,
    `grade` VARCHAR(10) DEFAULT NULL,
    `remarks` VARCHAR(120) DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4", 'exam_results');
hx_index($db, 'exam_results', 'idx_res_exam', '`exam_id`');
hx_index($db, 'exam_results', 'idx_res_grade', '`grade`');

hx_log('Done.');
