<?php
if (ob_get_level() === 0) ob_start();

/**
 * â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
 * Unified Authentication Handler â€” ISNM
 * All staff/student login requests route here.
 * Supports three authentication sources:
 *   â‘  staff           table  â†’ primary, via AuthenticationService
 *   â‘¡ hr_users        table  â†’ inline fallback (password_hash)
 *   â‘¢ bursar_users    table  â†’ inline fallback (password_hash)
 * â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
 */

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/error_handler.php';
require_once __DIR__ . '/auth-service.php';

if (session_status() === PHP_SESSION_NONE) {
    ini_set('session.use_only_cookies', 1);
    ini_set('session.cookie_httponly', 1);
    ini_set('session.cookie_samesite', 'Lax');
    ini_set('session.use_strict_mode', 1);
    $https = false;
    if (!empty($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off') {
        $https = true;
    }
    if (!empty($_SERVER['HTTP_X_FORWARDED_PROTO'])) {
        $https = in_array(strtolower((string)$_SERVER['HTTP_X_FORWARDED_PROTO']), ['https', 'wss'], true);
    }
    if ($https) {
        ini_set('session.cookie_secure', 1);
    } else {
        ini_set('session.cookie_secure', 0);
    }
    ini_set('session.cookie_path', SESSION_COOKIE_PATH);
    session_start();
}

// CSRF token generation for auth forms
if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

// Verify critical database connections are available (only for the specific flow being used)
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';
    $isStudentAction = in_array($action, ['student_login', 'student_set_password', 'check_student'], true);
    $isStaffAction = in_array($action, ['login', 'create_staff', 'create_student', 'change_password', 'forgot_password'], true);

    $students_conn = $isStudentAction ? @getStudentsConnection() : null;
    $staff_conn = ($isStaffAction || $action === '') ? @getStaffConnection() : null;

    // If required DB is unavailable, return user to login with a clear message (no dead-end error page).
    if ($isStudentAction && !$students_conn) {
        $_SESSION['error'] = 'Unable to connect to the student database right now. Please try again shortly.';
        header('Location: student-login.php');
        exit();
    }
    if ($isStaffAction && !$staff_conn) {
        $_SESSION['error'] = 'Unable to connect to the system database right now. Please try again shortly.';
        header('Location: staff-login.php');
        exit();
    }
    if (!$isStudentAction && !$isStaffAction && !@getStaffConnection()) {
        $_SESSION['error'] = 'Unable to connect to the system database right now. Please try again shortly.';
        header('Location: staff-login.php');
        exit();
    }
} elseif (($_GET['action'] ?? '') === 'check_student') {
    if (!@getStudentsConnection()) {
        header('Content-Type: application/json');
        echo json_encode(['exists' => false, 'has_password' => false, 'error' => 'Database unavailable']);
        exit();
    }
}

$auth_service = new AuthenticationService();

function validateStaffLoginAccess() {
    // Loosened for better usability; allow direct login if credentials are valid
    return true;
}

function validateStudentLoginAccess() {
    // Loosened for better usability
    return true;
}

// â”€â”€ helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

/** Try unified-staff auth; return result array on success, null on failure. */
function tryStaffAuth(string $email, string $password, AuthenticationService $auth_service) {
    $result = $auth_service->authenticateStaff($email, $password);
    if ($result['success']) return $result;
    // Return the actual error message so users know what went wrong
    return $result;
}

/** Try hr_users table auth; return result array on success, null on failure. */
function tryHrAuth(string $email, string $password) {
    try {
        $conn = getStaffConnection();
        if (!$conn) {
            error_log('tryHrAuth: Database connection failed');
            return ['success' => false, 'message' => 'Database unavailable. Please try again later.'];
        }
        // Account lockout check for hr_users
        @$conn->query("UPDATE hr_users SET locked_until = NULL, login_attempts = 0 WHERE locked_until IS NOT NULL AND locked_until <= NOW()");
        $lockCheck = @$conn->prepare('SELECT id FROM hr_users WHERE email = ? AND status = "active" AND locked_until > NOW() LIMIT 1');
        if ($lockCheck) {
            $lockCheck->bind_param('s', $email);
            if (!$lockCheck->execute()) { error_log('lockCheck execute failed: ' . ($lockCheck->error ?? 'unknown')); };
            if ($lockCheck->get_result()->num_rows > 0) {
                $lockCheck->close();
                return ['success' => false, 'message' => 'Account temporarily locked. Please try again later.'];
            }
            $lockCheck->close();
        }

        $stmt = $conn->prepare(
            'SELECT id, email, password_hash, full_name, role, status, login_attempts
             FROM hr_users WHERE email = ? AND status = "active" LIMIT 1'
        );
        $stmt->bind_param('s', $email);
        if (!$stmt->execute()) { error_log('$stmt execute failed: ' . ($stmt->error ?? 'unknown')); };
        $res = $stmt->get_result();
        if ($res->num_rows !== 1) return null;

        $u    = $res->fetch_assoc();
        $ok   = password_verify($password, $u['password_hash']);
        // Legacy support: auto-upgrade MD5/SHA1 hashes to bcrypt on successful login
        if (!$ok && strlen($u['password_hash']) === 32 && ctype_xdigit($u['password_hash'])) {
            $ok = (md5($password) === $u['password_hash']);
            if ($ok) error_log("tryHrAuth: Legacy MD5 password verified for $email — upgrading to bcrypt");
        } elseif (!$ok && strlen($u['password_hash']) === 40 && ctype_xdigit($u['password_hash'])) {
            $ok = (sha1($password) === $u['password_hash']);
            if ($ok) error_log("tryHrAuth: Legacy SHA1 password verified for $email — upgrading to bcrypt");
        }
        if (!$ok) {
            // Record failed attempt
            $attempts = ($u['login_attempts'] ?? 0) + 1;
            if ($attempts >= 10) {
                $lock = date('Y-m-d H:i:s', time() + 300);
                $conn->prepare("UPDATE hr_users SET login_attempts = ?, locked_until = ? WHERE id = ?")->execute([$attempts, $lock, $u['id']]);
            } else {
                $conn->prepare("UPDATE hr_users SET login_attempts = ? WHERE id = ?")->execute([$attempts, $u['id']]);
            }
            return null;
        }

        // Reset failed attempts on success
        $conn->prepare("UPDATE hr_users SET login_attempts = 0, locked_until = NULL WHERE id = ?")->execute([$u['id']]);

        // Rehash legacy password to bcrypt if successful
        if (!password_verify($password, $u['password_hash'])) {
            $newHash = password_hash($password, PASSWORD_DEFAULT);
            @$conn->prepare("UPDATE hr_users SET password_hash = ? WHERE id = ?")->execute([$newHash, $u['id']]);
        }

        $map = [
            'hr_manager'         => 'HR Manager',
            'hr_assistant'       => 'HR Manager',
            'director'           => 'HR Manager',
            'head_of_department' => 'HR Manager',
            'payroll_officer'    => 'HR Manager',
        ];
        $canonical_role = $map[$u['role']] ?? 'HR Manager';

        $_SESSION['hr_id']    = $u['id'];
        $_SESSION['hr_email'] = $u['email'];
        $_SESSION['hr_name']  = $u['full_name'];
        $_SESSION['hr_role']  = $canonical_role;

        return [
            'success' => true,
            'user'    => [
                'id'        => $u['id'],
                'email'     => $u['email'],
                'full_name' => $u['full_name'],
                'role'      => $canonical_role,
                'type'      => 'staff',
                'position'  => $canonical_role,
                'department'=> 'Human Resources',
            ],
        ];
    } catch (Throwable $e) {
        error_log('HR auth error: ' . $e->getMessage());
        return null;
    }
}

/** Try bursar_users table auth; return result array on success, null on failure. */
function tryBursarAuth(string $email, string $password) {
    try {
        $conn = getStudentsConnection();
        if (!$conn) {
            error_log('tryBursarAuth: Database connection failed');
            return ['success' => false, 'message' => 'Database unavailable. Please try again later.'];
        }
        // Account lockout check for bursar_users
        $conn->query("UPDATE bursar_users SET locked_until = NULL, login_attempts = 0 WHERE locked_until IS NOT NULL AND locked_until <= NOW()");
        $lockCheck = $conn->prepare('SELECT id FROM bursar_users WHERE email = ? AND status = "active" AND locked_until > NOW() LIMIT 1');
        if ($lockCheck) {
            $lockCheck->bind_param('s', $email);
            if (!$lockCheck->execute()) { error_log('lockCheck execute failed: ' . ($lockCheck->error ?? 'unknown')); };
            if ($lockCheck->get_result()->num_rows > 0) {
                $lockCheck->close();
                return ['success' => false, 'message' => 'Account temporarily locked. Please try again later.'];
            }
            $lockCheck->close();
        }

        $stmt = $conn->prepare(
            'SELECT id, email, password_hash, full_name, role, status, login_attempts
             FROM bursar_users WHERE email = ? AND status = "active" LIMIT 1'
        );
        $stmt->bind_param('s', $email);
        if (!$stmt->execute()) { error_log('$stmt execute failed: ' . ($stmt->error ?? 'unknown')); };
        $res = $stmt->get_result();
        if ($res->num_rows !== 1) return null;

        $u    = $res->fetch_assoc();
        $ok   = password_verify($password, $u['password_hash']);
        // Legacy support: auto-upgrade MD5/SHA1 hashes to bcrypt on successful login
        if (!$ok && strlen($u['password_hash']) === 32 && ctype_xdigit($u['password_hash'])) {
            $ok = (md5($password) === $u['password_hash']);
            if ($ok) error_log("tryBursarAuth: Legacy MD5 password verified for $email — upgrading to bcrypt");
        } elseif (!$ok && strlen($u['password_hash']) === 40 && ctype_xdigit($u['password_hash'])) {
            $ok = (sha1($password) === $u['password_hash']);
            if ($ok) error_log("tryBursarAuth: Legacy SHA1 password verified for $email — upgrading to bcrypt");
        }
        if (!$ok) {
            // Record failed attempt
            $attempts = ($u['login_attempts'] ?? 0) + 1;
            if ($attempts >= 10) {
                $lock = date('Y-m-d H:i:s', time() + 300);
                $conn->prepare("UPDATE bursar_users SET login_attempts = ?, locked_until = ? WHERE id = ?")->execute([$attempts, $lock, $u['id']]);
            } else {
                $conn->prepare("UPDATE bursar_users SET login_attempts = ? WHERE id = ?")->execute([$attempts, $u['id']]);
            }
            return null;
        }

        // Rehash legacy password to bcrypt if successful
        if ($ok && !password_verify($password, $u['password_hash'])) {
            $newHash = password_hash($password, PASSWORD_DEFAULT);
            @$conn->prepare("UPDATE bursar_users SET password_hash = ? WHERE id = ?")->execute([$newHash, $u['id']]);
        }

        // Reset failed attempts on success
        $conn->prepare("UPDATE bursar_users SET login_attempts = 0, locked_until = NULL WHERE id = ?")->execute([$u['id']]);

        $map = [
            'bursar'            => 'School Bursar',
            'accounts_assistant'=> 'School Bursar',
            'auditor'           => 'School Bursar',
        ];
        $canonical_role = $map[$u['role']] ?? 'School Bursar';

        $_SESSION['bursar_id']    = $u['id'];
        $_SESSION['bursar_email'] = $u['email'];
        $_SESSION['bursar_name']  = $u['full_name'];
        $_SESSION['bursar_role']  = $canonical_role;

        return [
            'success' => true,
            'user'    => [
                'id'        => $u['id'],
                'email'     => $u['email'],
                'full_name' => $u['full_name'],
                'role'      => $canonical_role,
                'type'      => 'staff',
                'position'  => $canonical_role,
                'department'=> 'Finance',
            ],
        ];
    } catch (Throwable $e) {
        error_log('Bursar auth error: ' . $e->getMessage());
        return null;
    }
}

/** Map a table-authenticated user through the standard session path. */
function applyLegacyUserSession(array $user_entry): void {
    global $auth_service;
    $auth_service->createSecureSession($user_entry);
    $_SESSION['email']       = $user_entry['email'];
    $_SESSION['full_name']   = $user_entry['full_name'];
    $_SESSION['role']        = $user_entry['role'];
    $_SESSION['type']        = 'staff';
    $_SESSION['position']    = $user_entry['position'];
    $_SESSION['department']  = $user_entry['department'];
    $_SESSION['can_access_all'] = $auth_service->hasFullInstitutionAccess($user_entry['role']);
}

// â”€â”€ route â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// â”€â”€ rate limit: check_student endpoint â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
if ($_SERVER['REQUEST_METHOD'] === 'GET' && ($_GET['action'] ?? '') === 'check_student') {
    header('Content-Type: application/json');
    $indexNumber = trim($_GET['index_number'] ?? '');
    if (empty($indexNumber)) { echo json_encode(['exists' => false]); exit(); }

    // Rate limit: max 10 lookups per IP per minute
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $rateKey = 'rate_check_student_' . $ip;
    $now = time();
    if (!isset($_SESSION[$rateKey])) $_SESSION[$rateKey] = [];
    $_SESSION[$rateKey] = array_filter($_SESSION[$rateKey], fn($t) => $t > $now - 60);
    if (count($_SESSION[$rateKey]) >= 10) {
        echo json_encode(['exists' => false, 'error' => 'rate_limited']);
        exit();
    }
    $_SESSION[$rateKey][] = $now;

    $conn = getConnection();
    if (!$conn) { echo json_encode(['exists' => false]); exit(); }
    $q = $conn->prepare("SELECT id, (password IS NOT NULL AND password != '') AS has_password FROM students WHERE index_number = ? LIMIT 1");
    if (!$q) { echo json_encode(['exists' => false, 'has_password' => false]); exit(); }
    $q->bind_param('s', $indexNumber);
    if (!$q->execute()) { error_log('$q execute failed: ' . ($q->error ?? 'unknown')); };
    $r = $q->get_result();
    $student = $r->fetch_assoc();
    $q->close();
    echo json_encode(['exists' => !empty($student), 'has_password' => !empty($student['has_password'])]);
    exit();
}

$action = $_POST['action'] ?? $_GET['action'] ?? '';



// Logout requires POST to prevent CSRF logout attacks
if ($action === 'logout' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    handleLogout();
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    session_write_close();
    header('Location: staff-login.php');
    exit();
}

// CSRF verification on all POST actions
$token = $_POST['csrf_token'] ?? $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
if (!hash_equals($_SESSION['csrf_token'] ?? '', $token)) {
    // Regenerate CSRF token so the refreshed page has a valid one
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    $_SESSION['error'] = 'Invalid security token. Please refresh and try again.';
    // Determine which login page to redirect back to
    $referrer = $_SERVER['HTTP_REFERER'] ?? '';
    if (strpos($referrer, 'student-login.php') !== false) {
        session_write_close();
        header('Location: student-login.php');
    } else {
        session_write_close();
        header('Location: staff-login.php');
    }
    exit();
}

// â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”â”
switch ($action) {

    // â”€â”€ Staff / organogram login â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    case 'staff_login':
        $email    = trim($_POST['email']    ?? '');
        $password = (string)($_POST['password'] ?? ''); // raw â€” no trim, no sanitize
        $requested_position = trim($_POST['requested_position'] ?? '');
        if ($requested_position === '' && !empty($_SESSION['requested_position'])) {
            $requested_position = $_SESSION['requested_position'];
        }

        // Capture redirect URL from POST or session
        $redirect_url = trim($_POST['redirect_url'] ?? '');
        if ($redirect_url === '' && !empty($_SESSION['login_redirect_url'])) {
            $redirect_url = $_SESSION['login_redirect_url'];
        }
        if ($redirect_url) {
            // Validate: only allow internal paths
            if (strpos($redirect_url, '..') !== false || strpos($redirect_url, '://') !== false) {
                $redirect_url = '';
            }
        }
        if ($redirect_url) {
            $_SESSION['login_redirect_url'] = $redirect_url;
        }

        if ($email === '' || $password === '') {
            $_SESSION['error'] = 'Email and password are required.';
            session_write_close();
            header('Location: staff-login.php');
            exit();
        }

        $result = null;

        // â‘  Unified staff table
        $result = tryStaffAuth($email, $password, $auth_service);

        // â‘¡ hr_users table (only if staff table had no matching email)
        if ($result !== null && !$result['success'] && strpos($result['message'] ?? '', 'Invalid email or password') !== false) {
            // Staff auth failed â€” try hr_users as fallback
            $hrResult = tryHrAuth($email, $password);
            if ($hrResult && $hrResult['success']) {
                $result = $hrResult;
                applyLegacyUserSession($result['user']);
            }
        }

        // â‘¢ bursar_users table (only if both above failed with invalid email)
        if ($result !== null && !$result['success'] && strpos($result['message'] ?? '', 'Invalid email or password') !== false) {
            $bursarResult = tryBursarAuth($email, $password);
            if ($bursarResult && $bursarResult['success']) {
                $result = $bursarResult;
                applyLegacyUserSession($result['user']);
            }
        }

        if ($result !== null && $result['success']) {
            // Create session if not already done by unified auth
            if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
                $auth_service->createSecureSession($result['user']);
            }
            if (!empty($_POST['remember'])) {
                $auth_service->issueRememberMe((int)($result['user']['id'] ?? 0), 'staff');
            }

            // Role-to-dashboard mapping
            $dashboardMap = [
                'Director General'       => 'dashboards/director-general.php',
                'CEO'                    => 'dashboards/ceo.php',
                'Director Academics'     => 'dashboards/director-academics.php',
                'Director Finance'       => 'dashboards/director-finance.php',
                'Director ICT'           => 'dashboards/director-ict.php',
                'Director Admissions'    => 'dashboards/director-admissions.php',
                'Director Admissions & Requirements' => 'dashboards/director-admissions.php',
                'School Principal'       => 'dashboards/school-principal.php',
                'Deputy Principal'       => 'dashboards/deputy-principal.php',
                'Academic Registrar'     => 'dashboards/academic-registrar.php',
                'School Bursar'          => 'dashboards/school-bursar.php',
                'School Secretary'       => 'dashboards/school-secretary.php',
                'HR Manager'             => 'dashboards/hr-manager.php',
                'School Librarian'       => 'dashboards/school-librarian.php',
                'Head Nursing'           => 'dashboards/head-nursing.php',
                'Head of Nursing'        => 'dashboards/head-nursing.php',
                'Head Midwifery'         => 'dashboards/head-midwifery.php',
                'Head of Midwifery'      => 'dashboards/head-midwifery.php',
                'Senior Lecturer'        => 'dashboards/senior-lecturers.php',
                'Senior Lecturers'       => 'dashboards/senior-lecturers.php',
                'Lecturer'               => 'dashboards/lecturers.php',
                'Lecturers'              => 'dashboards/lecturers.php',
                'Security Officer'       => 'dashboards/security.php',
                'Security'               => 'dashboards/security.php',
                'Storekeeper'            => 'dashboards/storekeeper.php',
                'Driver'                 => 'dashboards/drivers.php',
                'Drivers'                => 'dashboards/drivers.php',
                'Matron'                 => 'dashboards/matrons.php',
                'Matrons'                => 'dashboards/matrons.php',
                'Warden'                 => 'dashboards/wardens.php',
                'Wardens'                => 'dashboards/wardens.php',
                'Guild President'        => 'dashboards/guild-president.php',
                'Sickbay Nurse'          => 'dashboards/sickbay.php',
                'Sickbay'                => 'dashboards/sickbay.php',
                'Computer Lab Manager'   => 'dashboards/computer_lab.php',
                'Skills Lab Technician'  => 'dashboards/skills-lab.php',
                'Skills Lab Manager'     => 'dashboards/skills-lab.php',
                'Skills Lab'             => 'dashboards/skills-lab.php',
                'Events Coordinator'     => 'dashboards/events-manager.php',
                'Events Manager'         => 'dashboards/events-manager.php',
                'Alumni Relations Officer' => 'dashboards/alumni-manager.php',
                'Alumni Officer'         => 'dashboards/alumni-manager.php',
                'System Administrator'   => 'dashboards/system-admin.php',
            ];

            // Determine dashboard: prefer requested_position (organogram card clicked)
            $dashboard = null;
            if (!empty($requested_position)) {
                $resolvedForDashboard = $auth_service->resolveOrganogramPosition($requested_position);
                $dashboard = $auth_service->getDashboardRouteFromKey($resolvedForDashboard);
                if (!$dashboard) {
                    $dashboard = $auth_service->getDashboardRoute($resolvedForDashboard);
                }
            }
            // Fall back to the authenticated role using the map
            if (!$dashboard) {
                $sessionRole = $result['user']['role'] ?? ($_SESSION['role'] ?? '');
                $dashboard = $dashboardMap[$sessionRole] ?? null;
                if (!$dashboard) {
                    $dashboard = $auth_service->getDashboardRouteFromKey($sessionRole);
                }
                if (!$dashboard) {
                    $dashboard = $auth_service->getDashboardRoute($sessionRole);
                }
            }
            if (!$dashboard) { $dashboard = 'dashboards/director-general.php'; }

            unset($_SESSION['staff_login_allowed'], $_SESSION['staff_login_position']);

            // If a redirect URL was requested, go there instead of default dashboard (SAFE ALLOWLIST)
            if (!empty($_SESSION['login_redirect_url'])) {
                $target = (string)$_SESSION['login_redirect_url'];
                unset($_SESSION['login_redirect_url']);
                $_SESSION['success'] = 'Welcome, ' . ($result['user']['full_name'] ?? 'User');

                // Only allow internal relative paths we explicitly recognize
                $allowed = [
                    'dashboard.php',
                    'staff-login.php',
                    'student-login.php',
                    'student-password-setup.php',
                    'dashboards/student.php',
                    'dashboards/director-general.php',
                    'dashboards/system-admin.php',
                    'dashboards/director-admissions.php',
                    'dashboards/ceo.php',
                    'dashboards/director-academics.php',
                    'dashboards/director-finance.php',
                    'dashboards/director-ict.php',
                    'dashboards/school-principal.php',
                    'dashboards/deputy-principal.php',
                    'dashboards/academic-registrar.php',
                    'dashboards/school-bursar.php',
                    'dashboards/school-secretary.php',
                    'dashboards/hr-manager.php',
                    'dashboards/school-librarian.php',
                    'dashboards/head-nursing.php',
                    'dashboards/head-midwifery.php',
                    'dashboards/senior-lecturers.php',
                    'dashboards/lecturers.php',
                    'dashboards/matrons.php',
                    'dashboards/wardens.php',
                    'dashboards/security.php',
                    'dashboards/storekeeper.php',
                    'dashboards/drivers.php',
                    'dashboards/sickbay.php',
                    'dashboards/guild-president.php',
                    'dashboards/skills-lab.php',
                    'dashboards/computer_lab.php',
                    'dashboards/senior-lecturers.php',
                    'dashboards/student-management.php',
                    'dashboards/student-records.php',
                    'dashboards/student-discipline.php',
                    'dashboards/student-attendance.php',
                    'dashboards/student-announcements.php',
                    'dashboards/student-requests-desk.php',
                    'dashboards/student-downloads.php',
                    'dashboards/student-add.php',
                    'dashboards/student-library.php',
                    'dashboards/non-teaching-staff.php',
                    'dashboards/staff-attendance.php',
                    'dashboards/staff-directory.php',
                    'dashboards/staff-disciplinary.php',
                    'dashboards/events-manager.php',
                    'dashboards/alumni-manager.php',
                    'dashboards/timetable.php',
                    'dashboards/exams-results.php',
                    'dashboards/grade-scales.php',
                    'dashboards/course-registration.php',
                    'dashboards/donation-tracking.php',
                    'dashboards/portal-messages.php',
                    'dashboards/recycle_bin.php',
                ];

                // Normalize target: strip base path, query, fragment
                $normalized = $target;
                $normalized = strtok($normalized, "?#");
                // Strip leading /ISNM/ or any leading /path/ prefix
                $basePath = dirname($_SERVER['SCRIPT_NAME']) ?: '';
                if ($basePath !== '' && $basePath !== '/' && strpos($normalized, $basePath) === 0) {
                    $normalized = substr($normalized, strlen($basePath));
                }
                $normalized = ltrim($normalized, '/');

                // Forbid traversal and absolute URLs
                if (strpos($normalized, '..') !== false || strpos($normalized, '://') !== false || strlen($normalized) === 0) {
                    $normalized = '';
                }

                // Allow only known safe internal routes
                if ($normalized && in_array($normalized, $allowed, true)) {
                    session_write_close();
                    header('Location: ' . $normalized);
                } else {
                    session_write_close();
                    header('Location: ' . $dashboard);
                }
                exit();
            }

            $_SESSION['success'] = 'Welcome, ' . ($result['user']['full_name'] ?? 'User');
            session_write_close();
            header('Location: ' . $dashboard);
            exit();
        } else {
            $_SESSION['error'] = ($result['message'] ?? 'Invalid email or password.');
            $redirectPosition = $requested_position ?: ($_SESSION['requested_position'] ?? '');
            $redirectUrl = 'staff-login.php';
            $params = [];
            if ($redirectPosition !== '') {
                $params[] = 'position=' . urlencode($redirectPosition);
            }
            if ($redirect_url) {
                $params[] = 'redirect=' . urlencode($redirect_url);
            }
            if (!empty($params)) {
                $redirectUrl .= '?' . implode('&', $params);
            }
            session_write_close();
            header("Location: $redirectUrl");
        }
        exit();

    // â”€â”€ Student login â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    case 'student_login':
        handleStudentLogin();
        break;

    case 'student_set_password':
        handleStudentSetPassword();
        break;

    // â”€â”€ Create student account â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    case 'create_student':
        handleCreateStudent();
        break;

    // â”€â”€ Create staff account â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    case 'create_staff':
        handleCreateStaff();
        break;

    // â”€â”€ Change password â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    case 'change_password':
        header('Content-Type: application/json');
        $curPw  = $_POST['current_password'] ?? '';
        $newPw  = $_POST['new_password'] ?? '';
        $confPw = $_POST['confirm_password'] ?? '';
        if (empty($curPw) || empty($newPw) || empty($confPw)) {
            echo json_encode(['success' => false, 'message' => 'All password fields are required.']); exit;
        }
        if ($newPw !== $confPw) {
            echo json_encode(['success' => false, 'message' => 'New passwords do not match.']); exit;
        }
        if (strlen($newPw) < 8) {
            echo json_encode(['success' => false, 'message' => 'Password must be at least 8 characters.']); exit;
        }
        if (!isset($_SESSION['user_id']) || !isset($_SESSION['type'])) {
            echo json_encode(['success' => false, 'message' => 'Not authenticated.']); exit;
        }
        $uid = (int)$_SESSION['user_id'];
        $isStaff = ($_SESSION['type'] ?? '') === 'staff';
        $conn = $isStaff ? getStaffConnection() : getStudentsConnection();
        if (!$conn) { echo json_encode(['success' => false, 'message' => 'Database error.']); exit; }
        $table = $isStaff ? 'staff' : 'students';
        $idCol = 'id';
        // Whitelist table and column names to prevent injection
        $allowedTables = ['staff', 'students'];
        $allowedCols = ['id'];
        if (!in_array($table, $allowedTables, true) || !in_array($idCol, $allowedCols, true)) {
            echo json_encode(['success' => false, 'message' => 'Invalid request.']); exit;
        }
        $s = $conn->prepare("SELECT password FROM $table WHERE $idCol = ? LIMIT 1");
        if (!$s) { echo json_encode(['success' => false, 'message' => 'Query error.']); exit; }
        $s->bind_param('i', $uid);
        if (!$s->execute()) { error_log('$s execute failed: ' . ($s->error ?? 'unknown')); };
        $r = $s->get_result()->fetch_assoc();
        $s->close();
        if (!$r) { echo json_encode(['success' => false, 'message' => 'User not found.']); exit; }
        if (!password_verify($curPw, $r['password'])) {
            echo json_encode(['success' => false, 'message' => 'Current password is incorrect.']); exit;
        }
        $hash = password_hash($newPw, PASSWORD_DEFAULT);
        $up = $conn->prepare("UPDATE $table SET password = ? WHERE $idCol = ?");
        if (!$up) { echo json_encode(['success' => false, 'message' => 'Update error.']); exit; }
        $up->bind_param('si', $hash, $uid);
        $ok = $up->execute();
        $up->close();
        if ($ok) {
            if (function_exists('logActivity')) {
                logActivity($uid, $isStaff ? 'Staff' : 'Student', 'Password Changed', 'User changed their password', $table, $uid);
            }
            echo json_encode(['success' => true, 'message' => 'Password updated successfully.']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to update password.']);
        }
        exit;

    // â”€â”€ Logout â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    case 'logout':
        handleLogout();
        break;

    default:
        $_SESSION['error'] = 'Invalid action.';
        session_write_close();
        header('Location: index.php');
        exit();
}

// â”€â”€ sub-handlers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function handleStudentLogin() {
    global $auth_service;
    $index_number = trim($_POST['index_number'] ?? '');
    $full_name    = trim($_POST['full_name'] ?? '');
    $phone_number = trim($_POST['phone_number'] ?? '');
    $password      = $_POST['password'] ?? null;
    $student_role  = sanitizeInput($_POST['student_role'] ?? '');

    if ($student_role) {
        $_SESSION['student_role'] = $student_role;
    }

    $res = $auth_service->authenticateStudent($index_number, $full_name, $phone_number, $password);
    if ($res['success']) {
        if (!empty($res['first_login'])) {
            $_SESSION['pending_student_auth'] = [
                'student_id' => $res['user']['id'],
                'index_number' => $res['user']['index_number'],
                'full_name' => $res['user']['full_name'],
                'phone' => $res['user']['phone']
            ];
            unset($_SESSION['student_login_allowed']);
            $_SESSION['success'] = 'Details verified. Please set your student portal password.';
            session_write_close();
            header('Location: student-password-setup.php');
        } else {
            $auth_service->createSecureSession($res['user']);
            if (!empty($_POST['remember'])) {
                $auth_service->issueRememberMe((int)($res['user']['id'] ?? 0), 'student');
            }
            unset($_SESSION['student_login_allowed']);
            $_SESSION['success'] = 'Welcome, ' . $res['user']['full_name'];
            session_write_close();
            header('Location: dashboards/student.php');
        }
    } else {
        $_SESSION['error'] = $res['message'];
        session_write_close();
        header('Location: student-login.php');
    }
    exit();
}

function handleStudentSetPassword() {
    global $auth_service;
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }

    $pending = $_SESSION['pending_student_auth'] ?? null;
    if (!$pending || empty($pending['student_id'])) {
        $_SESSION['error'] = 'Student verification session expired. Please login again.';
        session_write_close();
        header('Location: student-login.php');
        exit();
    }

    $password = $_POST['password'] ?? '';
    $confirm_password = $_POST['confirm_password'] ?? '';

    if (trim($password) === '' || trim($confirm_password) === '') {
        $_SESSION['error'] = 'Please enter and confirm your new password.';
        session_write_close();
        header('Location: student-password-setup.php');
        exit();
    }

    if ($password !== $confirm_password) {
        $_SESSION['error'] = 'Passwords do not match.';
        session_write_close();
        header('Location: student-password-setup.php');
        exit();
    }

    $result = $auth_service->setStudentPassword((int)$pending['student_id'], $password);
    if (!$result['success']) {
        $_SESSION['error'] = $result['message'];
        session_write_close();
        header('Location: student-password-setup.php');
        exit();
    }

    $student = $auth_service->getStudentById((int)$pending['student_id']);
    if (!$student) {
        $_SESSION['error'] = 'Unable to load student after password setup. Please login again.';
        session_write_close();
        header('Location: student-login.php');
        exit();
    }

    $auth_service->createSecureSession([
        'id' => $student['id'],
        'index_number' => $student['index_number'],
        'full_name' => $student['first_name'] . ' ' . $student['surname'],
        'phone' => $student['phone'] ?? '',
        'role' => 'student',
        'type' => 'student'
    ]);

    unset($_SESSION['pending_student_auth']);
    unset($_SESSION['student_login_allowed']);
    $_SESSION['success'] = 'Password created successfully. You are now logged in.';
    session_write_close();
    header('Location: dashboards/student.php');
    exit();
}

function handleCreateStudent() {
    global $auth_service;
    if (!$auth_service->isAuthenticated()) {
        $_SESSION['error'] = 'Authentication required.';
        session_write_close();
        header('Location: staff-login.php'); exit();
    }
    if (!$auth_service->canCreateStudents($_SESSION['role'] ?? '')) {
        $_SESSION['error'] = 'Permission denied: your role is not allowed to create student accounts.';
        session_write_close();
        header('Location: staff-login.php'); exit();
    }
    $data = [
        'index_number' => $_POST['index_number'] ?? '',
        'full_name'    => $_POST['full_name']    ?? '',
        'phone'        => $_POST['phone']        ?? '',
        'set_name'     => $_POST['set_name']     ?? '',
        'program'      => $_POST['program']      ?? '',
        'level'        => $_POST['level']        ?? '',
        'intake_year'  => $_POST['intake_year']  ?? '',
        'intake_period'=> $_POST['intake_period']?? '',
        'email'        => $_POST['email']        ?? '',
    ];
    $res = $auth_service->createStudentAccount($data);
    if ($res['success']) {
        require_once __DIR__ . '/includes/notification_helper.php';
        $name = $data['full_name'] ?? '';
        if (function_exists('createNotification')) {
            $nid = createNotification("New Student: $name", "Student $name has been created.", '', 'info', 'fas fa-user-graduate');
            if ($nid && function_exists('notifyAllStaff')) notifyAllStaff($nid);
        }
    }
    $message = $res['message'];
    if ($res['success'] && !empty($res['data']['temporary_password'])) {
        $message .= ' Login ID: ' . $res['data']['index_number'] . '. Temporary password: ' . $res['data']['temporary_password'];
    }
    $_SESSION[$res['success'] ? 'success' : 'error'] = $message;
    $referer = $_SERVER['HTTP_REFERER'] ?? '';
    $parsedRef = parse_url($referer);
    $safeRef = ($referer && (!$parsedRef || !isset($parsedRef['host']) || $parsedRef['host'] === ($_SERVER['HTTP_HOST'] ?? '')) && strpos($referer, '://') === false) ? $referer : 'staff-login.php';
    session_write_close();
    header('Location: ' . $safeRef);
    exit();
}

function handleCreateStaff() {
    global $auth_service;
    if (!$auth_service->isAuthenticated()) {
        $_SESSION['error'] = 'Authentication required.';
        session_write_close();
        header('Location: staff-login.php'); exit();
    }
    $actorRole = strtolower((string)($_SESSION['role'] ?? ''));
    $allowedCreatorRoles = ['system administrator', 'admin', 'owner', 'super admin', 'director general',
        'ceo', 'hr manager', 'director human resources', 'director of human resources', 'principal'];
    $canCreate = false;
    foreach ($allowedCreatorRoles as $allowed) {
        if ($actorRole === $allowed || strpos($actorRole, $allowed) !== false) {
            $canCreate = true;
            break;
        }
    }
    if (!$canCreate) {
        $_SESSION['error'] = 'Permission denied: your role is not allowed to create staff accounts.';
        session_write_close();
        header('Location: staff-login.php'); exit();
    }
    $data = [
        'full_name'  => $_POST['full_name']  ?? '',
        'email'      => $_POST['email']      ?? '',
        'phone'      => $_POST['phone']      ?? '',
        'password'   => $_POST['password']   ?? '',
        'role'       => $_POST['role']       ?? '',
        'position'   => $_POST['position']   ?? '',
        'department' => $_POST['department'] ?? '',
    ];
    $res = $auth_service->createStaffAccount($data);
    if ($res['success']) {
        require_once __DIR__ . '/includes/notification_helper.php';
        $name = $data['full_name'] ?? '';
        if (function_exists('createNotification')) {
            $nid = createNotification("New Staff: $name", "Staff $name has been created.", '', 'info', 'fas fa-user-plus');
            if ($nid && function_exists('notifyAllStaff')) notifyAllStaff($nid);
        }
    }
    $_SESSION[$res['success'] ? 'success' : 'error'] = $res['message'];
    $referer = $_SERVER['HTTP_REFERER'] ?? '';
    $parsedRef = parse_url($referer);
    $safeRef = ($referer && (!$parsedRef || !isset($parsedRef['host']) || $parsedRef['host'] === ($_SERVER['HTTP_HOST'] ?? '')) && strpos($referer, '://') === false) ? $referer : 'staff-login.php';
    session_write_close();
    header('Location: ' . $safeRef);
    exit();
}

function handleLogout() {
    global $auth_service;
    if (session_status() === PHP_SESSION_NONE) session_start();
    $userType = $_SESSION['type'] ?? '';
    $auth_service->logout();
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
    }
    session_write_close();
    if ($userType === 'student') {
        header('Location: student-login.php');
    } else {
        header('Location: staff-login.php');
    }
    exit();
}
