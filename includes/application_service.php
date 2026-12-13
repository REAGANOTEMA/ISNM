<?php
/**
 * ISNM Application + OTP service.
 *
 * Shared, framework-free helpers used by /api/otp and /api/applications.
 * All schema changes are additive and created defensively, so the module can be
 * deployed without a manual migration step:
 *   - otp_codes        : short-lived, hashed SMS verification codes + tokens
 *   - sms_log          : audit trail of outbound SMS
 *   - phone_verified_at: optional column added to student_applications
 */

require_once __DIR__ . '/SmsService.php';

if (!function_exists('isnm_normalize_phone')) {
    /** Normalise any Ugandan number to +256XXXXXXXXX, or return false. */
    function isnm_normalize_phone($phone)
    {
        $digits = preg_replace('/\D+/', '', (string) $phone);
        if ($digits === null) return false;
        if (strlen($digits) === 10 && $digits[0] === '0') {
            return '+256' . substr($digits, 1);
        }
        if (strlen($digits) === 12 && substr($digits, 0, 3) === '256') {
            return '+' . $digits;
        }
        if (strlen($digits) === 9) {
            return '+256' . $digits;
        }
        return false;
    }
}

if (!function_exists('isnm_ensure_application_schema')) {
    /** Create OTP/SMS tables and the optional verification column. Additive only. */
    function isnm_ensure_application_schema(mysqli $conn): void
    {
        @$conn->query("CREATE TABLE IF NOT EXISTS otp_codes (
            id INT AUTO_INCREMENT PRIMARY KEY,
            phone VARCHAR(20) NOT NULL,
            purpose VARCHAR(40) NOT NULL DEFAULT 'application',
            code_hash VARCHAR(255) NOT NULL,
            attempts INT NOT NULL DEFAULT 0,
            expires_at DATETIME NOT NULL,
            verified_at DATETIME NULL,
            verified_token VARCHAR(64) NULL,
            consumed_at DATETIME NULL,
            ip VARCHAR(45) NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_phone_purpose (phone, purpose),
            INDEX idx_token (verified_token)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci");

        @$conn->query("CREATE TABLE IF NOT EXISTS sms_log (
            id INT AUTO_INCREMENT PRIMARY KEY,
            phone VARCHAR(20) NOT NULL,
            message TEXT NULL,
            driver VARCHAR(30) NULL,
            status VARCHAR(30) NULL,
            provider_ref VARCHAR(120) NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_phone (phone)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci");

        $check = @$conn->query("SHOW COLUMNS FROM student_applications LIKE 'phone_verified_at'");
        if ($check && $check->num_rows === 0) {
            @$conn->query("ALTER TABLE student_applications ADD COLUMN phone_verified_at DATETIME NULL");
        }
    }
}

if (!function_exists('isnm_log_sms')) {
    function isnm_log_sms(mysqli $conn, string $phone, string $message, string $driver, bool $ok): void
    {
        $status = $ok ? 'sent' : 'failed';
        $stmt = @$conn->prepare("INSERT INTO sms_log (phone, message, driver, status, created_at) VALUES (?, ?, ?, ?, NOW())");
        if ($stmt) {
            $stmt->bind_param('ssss', $phone, $message, $driver, $status);
            @$stmt->execute();
            $stmt->close();
        }
    }
}

if (!function_exists('isnm_issue_otp')) {
    /**
     * Create and send a 6-digit code.
     * @return array{success:bool,message:string,status?:int,expiresIn?:int,debugCode?:?string}
     */
    function isnm_issue_otp(mysqli $conn, $phoneRaw, string $purpose = 'application'): array
    {
        $phone = isnm_normalize_phone($phoneRaw);
        if ($phone === false) {
            return ['success' => false, 'message' => 'Enter a valid Ugandan phone number (e.g. 0700123456).', 'status' => 422];
        }

        $stmt = $conn->prepare("SELECT COUNT(*) AS c FROM otp_codes WHERE phone = ? AND purpose = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 1 HOUR)");
        if ($stmt) {
            $stmt->bind_param('ss', $phone, $purpose);
            $stmt->execute();
            $count = (int) (($stmt->get_result()->fetch_assoc()['c'] ?? 0));
            $stmt->close();
            if ($count >= 5) {
                return ['success' => false, 'message' => 'Too many codes requested. Please try again later.', 'status' => 429];
            }
        }

        $recent = $conn->prepare("SELECT TIMESTAMPDIFF(SECOND, created_at, NOW()) AS age FROM otp_codes WHERE phone = ? AND purpose = ? ORDER BY id DESC LIMIT 1");
        if ($recent) {
            $recent->bind_param('ss', $phone, $purpose);
            $recent->execute();
            $row = $recent->get_result()->fetch_assoc();
            $recent->close();
            if ($row && (int) $row['age'] < 60) {
                return ['success' => false, 'message' => 'Please wait a minute before requesting another code.', 'status' => 429];
            }
        }

        // Retire any older, still-active codes for this number.
        @$conn->query("UPDATE otp_codes SET consumed_at = NOW() WHERE phone = " . $conn->real_escape_string($phone)
            . " AND purpose = '" . $conn->real_escape_string($purpose) . "' AND consumed_at IS NULL");

        $code = (string) random_int(100000, 999999);
        $hash = password_hash($code, PASSWORD_DEFAULT);
        $ip = substr((string) ($_SERVER['REMOTE_ADDR'] ?? ''), 0, 45);

        $insert = $conn->prepare("INSERT INTO otp_codes (phone, purpose, code_hash, expires_at, ip, created_at) VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE), ?, NOW())");
        if (!$insert) {
            return ['success' => false, 'message' => 'Verification is temporarily unavailable.', 'status' => 500];
        }
        $insert->bind_param('ssss', $phone, $purpose, $hash, $ip);
        if (!$insert->execute()) {
            $insert->close();
            return ['success' => false, 'message' => 'Could not create a verification code.', 'status' => 500];
        }
        $insert->close();

        $message = "Your ISNM verification code is {$code}. It expires in 10 minutes. Do not share this code with anyone.";
        $result = SmsService::send($phone, $message);
        isnm_log_sms($conn, $phone, $message, (string) ($result['driver'] ?? 'log'), (bool) ($result['success'] ?? false));

        if (empty($result['success'])) {
            return ['success' => false, 'message' => 'We could not send the SMS. Please try again.', 'status' => 502];
        }

        $debugCode = SmsService::driver() === 'log' ? $code : null;

        return [
            'success'    => true,
            'message'    => 'Verification code sent.',
            'expiresIn'  => 600,
            'debugCode'  => $debugCode,
        ];
    }
}

if (!function_exists('isnm_verify_otp')) {
    /**
     * Verify a code. On success returns a single-use token for submission.
     * @return array{success:bool,message:string,status?:int,token?:string}
     */
    function isnm_verify_otp(mysqli $conn, $phoneRaw, $codeRaw, string $purpose = 'application'): array
    {
        $phone = isnm_normalize_phone($phoneRaw);
        $code = preg_replace('/\D+/', '', (string) $codeRaw);
        if ($phone === false) {
            return ['success' => false, 'message' => 'Enter a valid phone number.', 'status' => 422];
        }
        if ($code === '' || strlen($code) !== 6) {
            return ['success' => false, 'message' => 'Enter the 6-digit code sent to your phone.', 'status' => 422];
        }

        $stmt = $conn->prepare("SELECT id, code_hash, attempts, TIMESTAMPDIFF(SECOND, NOW(), expires_at) AS seconds_left FROM otp_codes
            WHERE phone = ? AND purpose = ? AND verified_at IS NULL AND consumed_at IS NULL
            ORDER BY id DESC LIMIT 1");
        $stmt->bind_param('ss', $phone, $purpose);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        if (!$row) {
            return ['success' => false, 'message' => 'No active code found. Please request a new one.', 'status' => 422];
        }
        if ((int) $row['seconds_left'] <= 0) {
            return ['success' => false, 'message' => 'This code has expired. Please request a new one.', 'status' => 422];
        }
        if ((int) $row['attempts'] >= 5) {
            return ['success' => false, 'message' => 'Too many incorrect attempts. Please request a new code.', 'status' => 429];
        }
        if (!password_verify($code, (string) $row['code_hash'])) {
            $id = (int) $row['id'];
            @$conn->query("UPDATE otp_codes SET attempts = attempts + 1 WHERE id = $id");
            return ['success' => false, 'message' => 'That code is not correct. Please check and try again.', 'status' => 422];
        }

        $token = bin2hex(random_bytes(24));
        $id = (int) $row['id'];
        $update = $conn->prepare("UPDATE otp_codes SET verified_at = NOW(), verified_token = ?, expires_at = DATE_ADD(NOW(), INTERVAL 30 MINUTE) WHERE id = ?");
        $update->bind_param('si', $token, $id);
        $update->execute();
        $update->close();

        return ['success' => true, 'message' => 'Phone verified.', 'token' => $token];
    }
}

if (!function_exists('isnm_consume_verification')) {
    /** Validate and single-use consume a verification token for a phone. */
    function isnm_consume_verification(mysqli $conn, $phoneRaw, $token, string $purpose = 'application'): bool
    {
        $phone = isnm_normalize_phone($phoneRaw);
        $token = trim((string) $token);
        if ($phone === false || $token === '' || !preg_match('/^[a-f0-9]{48}$/i', $token)) {
            return false;
        }

        $stmt = $conn->prepare("SELECT id FROM otp_codes
            WHERE phone = ? AND purpose = ? AND verified_token = ?
              AND verified_at IS NOT NULL AND consumed_at IS NULL AND expires_at > NOW()
            LIMIT 1");
        $stmt->bind_param('sss', $phone, $purpose, $token);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        $stmt->close();
        if (!$row) return false;

        $id = (int) $row['id'];
        @$conn->query("UPDATE otp_codes SET consumed_at = NOW() WHERE id = $id");
        return true;
    }
}

if (!function_exists('isnm_db_now')) {
    /** Current timestamp according to the database, keeping records timezone-consistent. */
    function isnm_db_now(mysqli $conn): string
    {
        $result = @$conn->query('SELECT NOW() AS n');
        if ($result) {
            $row = $result->fetch_assoc();
            if (!empty($row['n'])) return (string) $row['n'];
        }
        return date('Y-m-d H:i:s');
    }
}

if (!function_exists('isnm_generate_application_number')) {
    function isnm_generate_application_number(mysqli $conn): string
    {
        $prefix = 'ISNM' . date('Y');
        for ($i = 0; $i < 10; $i++) {
            $candidate = $prefix . str_pad((string) random_int(1000, 9999), 4, '0', STR_PAD_LEFT);
            $stmt = @$conn->prepare("SELECT id FROM student_applications WHERE application_number = ? LIMIT 1");
            if (!$stmt) break;
            $stmt->bind_param('s', $candidate);
            $stmt->execute();
            $exists = (bool) $stmt->get_result()->fetch_assoc();
            $stmt->close();
            if (!$exists) return $candidate;
        }
        return $prefix . strtoupper(bin2hex(random_bytes(4)));
    }
}

if (!function_exists('isnm_handle_upload')) {
    /**
     * Safely validate and move one uploaded file.
     * @return array{ok:bool,path:?string,error:?string,skipped:bool}
     */
    function isnm_handle_upload(string $field, string $destDir, array $allowedMime, int $maxBytes, bool $required = false): array
    {
        if (!isset($_FILES[$field]) || ($_FILES[$field]['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
            if ($required) {
                return ['ok' => false, 'path' => null, 'error' => 'This document is required.', 'skipped' => false];
            }
            return ['ok' => true, 'path' => null, 'error' => null, 'skipped' => true];
        }

        $file = $_FILES[$field];
        if (($file['error'] ?? UPLOAD_ERR_OK) !== UPLOAD_ERR_OK) {
            return ['ok' => false, 'path' => null, 'error' => 'The file could not be uploaded. Please try again.', 'skipped' => false];
        }
        if ((int) $file['size'] > $maxBytes) {
            $mb = round($maxBytes / 1048576, 1);
            return ['ok' => false, 'path' => null, 'error' => "File is too large (max {$mb} MB).", 'skipped' => false];
        }
        if (!is_uploaded_file($file['tmp_name'])) {
            return ['ok' => false, 'path' => null, 'error' => 'Invalid upload.', 'skipped' => false];
        }

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = (string) $finfo->file($file['tmp_name']);
        if (!isset($allowedMime[$mime])) {
            return ['ok' => false, 'path' => null, 'error' => 'Unsupported file type. Upload a PDF or image.', 'skipped' => false];
        }

        if (!is_dir($destDir) && !@mkdir($destDir, 0775, true) && !is_dir($destDir)) {
            return ['ok' => false, 'path' => null, 'error' => 'Storage is unavailable. Please contact the admissions office.', 'skipped' => false];
        }

        $ext = $allowedMime[$mime];
        $name = bin2hex(random_bytes(8)) . '.' . $ext;
        $target = rtrim($destDir, '/\\') . DIRECTORY_SEPARATOR . $name;
        if (!@move_uploaded_file($file['tmp_name'], $target)) {
            return ['ok' => false, 'path' => null, 'error' => 'Could not save the uploaded file.', 'skipped' => false];
        }

        return ['ok' => true, 'path' => $name, 'error' => null, 'skipped' => false];
    }
}

if (!function_exists('isnm_store_application')) {
    /** Insert into the canonical website student_applications table. */
    function isnm_store_application(mysqli $conn, array $fields): int
    {
        $allowed = [
            'application_number', 'first_name', 'surname', 'other_name', 'date_of_birth',
            'gender', 'nationality', 'email', 'phone', 'address', 'program_applied',
            'previous_school', 'uce_results', 'uace_results', 'academic_document', 'photo',
            'uce_certificate_doc', 'uace_certificate_doc', 'unmeb_result_slip',
            'unmeb_certificate', 'enrolment_certificate', 'practicing_license_doc',
            'academic_transcript', 'status', 'submitted_at', 'phone_verified_at',
        ];

        $columns = [];
        $values = [];
        foreach ($allowed as $column) {
            if (array_key_exists($column, $fields)) {
                $columns[] = $column;
                $values[] = $fields[$column];
            }
        }
        if (!$columns) {
            throw new Exception('No application data supplied.');
        }

        $placeholders = implode(', ', array_fill(0, count($columns), '?'));
        $sql = 'INSERT INTO student_applications (' . implode(', ', $columns) . ') VALUES (' . $placeholders . ')';
        $stmt = $conn->prepare($sql);
        if (!$stmt) {
            throw new Exception('Could not prepare the application: ' . $conn->error);
        }

        $types = str_repeat('s', count($values));
        $bind = [$types];
        foreach ($values as $i => $_) {
            $bind[] = &$values[$i];
        }
        call_user_func_array([$stmt, 'bind_param'], $bind);
        if (!$stmt->execute()) {
            $error = $stmt->error;
            $stmt->close();
            throw new Exception('Could not save the application: ' . $error);
        }
        $id = (int) $stmt->insert_id;
        $stmt->close();
        return $id;
    }
}

if (!function_exists('isnm_mirror_system_application')) {
    /** Best-effort mirror into the legacy system table so staff dashboards see it. */
    function isnm_mirror_system_application(mysqli $system, array $fields): void
    {
        try {
            $columns = [
                'application_number', 'first_name', 'surname', 'other_name', 'email', 'phone',
                'program', 'intake', 'status', 'submitted_at', 'academic_document', 'photo',
                'uce_certificate_doc', 'uace_certificate_doc', 'unmeb_result_slip', 'unmeb_certificate',
                'enrolment_certificate', 'practicing_license_doc', 'academic_transcript',
                'academic_year', 'applicant_name', 'application_date', 'application_status',
            ];
            $values = [
                'application_number'    => $fields['application_number'] ?? null,
                'first_name'            => $fields['first_name'] ?? null,
                'surname'               => $fields['surname'] ?? null,
                'other_name'            => $fields['other_name'] ?? null,
                'email'                 => $fields['email'] ?? null,
                'phone'                 => $fields['phone'] ?? null,
                'program'               => $fields['program_applied'] ?? null,
                'intake'                => $fields['intake'] ?? null,
                'status'                => 'Pending',
                'submitted_at'          => $fields['submitted_at'] ?? date('Y-m-d H:i:s'),
                'academic_document'     => $fields['academic_document'] ?? null,
                'photo'                 => $fields['photo'] ?? null,
                'uce_certificate_doc'   => $fields['uce_certificate_doc'] ?? null,
                'uace_certificate_doc'  => $fields['uace_certificate_doc'] ?? null,
                'unmeb_result_slip'     => $fields['unmeb_result_slip'] ?? null,
                'unmeb_certificate'     => $fields['unmeb_certificate'] ?? null,
                'enrolment_certificate' => $fields['enrolment_certificate'] ?? null,
                'practicing_license_doc'=> $fields['practicing_license_doc'] ?? null,
                'academic_transcript'   => $fields['academic_transcript'] ?? null,
                'academic_year'         => date('Y'),
                'applicant_name'        => trim(($fields['first_name'] ?? '') . ' ' . ($fields['other_name'] ?? '') . ' ' . ($fields['surname'] ?? '')),
                'application_date'      => date('Y-m-d'),
                'application_status'    => 'Applied',
            ];

            $placeholders = implode(', ', array_fill(0, count($columns), '?'));
            $sql = 'INSERT INTO student_applications (' . implode(', ', $columns) . ') VALUES (' . $placeholders . ')';
            $stmt = $system->prepare($sql);
            if (!$stmt) return;
            $types = str_repeat('s', count($columns));
            $bind = [$types];
            foreach ($columns as $i => $_) {
                $bind[] = &$values[$columns[$i]];
            }
            call_user_func_array([$stmt, 'bind_param'], $bind);
            @$stmt->execute();
            $stmt->close();
        } catch (Throwable $e) {
            error_log('[applications] system mirror skipped: ' . $e->getMessage());
        }
    }
}
