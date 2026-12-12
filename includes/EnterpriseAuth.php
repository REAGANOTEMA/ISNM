<?php
/**
 * Enterprise Authentication & RBAC Middleware for ISNM ERP.
 * Single entry point for all auth-related operations across the system.
 */
if (class_exists('EnterpriseAuth', false)) return;

require_once __DIR__ . '/Response.php';

class EnterpriseAuth {
    private static ?EnterpriseAuth $instance = null;
    private ?AuthenticationService $authService = null;
    private array $roleHierarchy = [];
    private array $permissionCache = [];

    // Role hierarchy: higher index = more authority
    private const ROLE_HIERARCHY = [
        'student',
        'lecturer',
        'non-teaching-staff',
        'secretary',
        'hr-manager',
        'school-librarian',
        'head-of-department',
        'head-of-nursing',
        'head-of-midwifery',
        'matron',
        'bursar',
        'deputy-principal',
        'principal',
        'academic-registrar',
        'director',
        'system-administrator',
        'director-general',
        'ceo',
    ];

    // Permission matrix: role => allowed modules
    private const PERMISSIONS = [
        'student'              => ['dashboard', 'timetable', 'exam', 'progress', 'fees', 'library'],
        'lecturer'             => ['dashboard', 'attendance', 'marks', 'notes', 'timetable', 'leaves'],
        'non-teaching-staff'   => ['dashboard', 'attendance', 'leaves'],
        'secretary'            => ['dashboard', 'appointments', 'documents', 'communications'],
        'hr-manager'           => ['dashboard', 'staff', 'payroll', 'recruitment', 'appraisals', 'leaves'],
        'school-librarian'     => ['dashboard', 'library', 'inventory'],
        'head-of-department'   => ['dashboard', 'staff', 'budget', 'reports', 'curriculum'],
        'head-of-nursing'      => ['dashboard', 'staff', 'budget', 'reports', 'curriculum'],
        'head-of-midwifery'    => ['dashboard', 'staff', 'budget', 'reports', 'curriculum'],
        'matron'               => ['dashboard', 'staff', 'budget', 'reports', 'curriculum'],
        'bursar'               => ['dashboard', 'fees', 'payments', 'ledger', 'payroll', 'reports', 'tax'],
        'deputy-principal'     => ['dashboard', 'students', 'staff', 'discipline', 'academics'],
        'principal'            => ['dashboard', 'students', 'staff', 'academics', 'discipline', 'reports'],
        'academic-registrar'   => ['dashboard', 'students', 'exams', 'transcripts', 'graduation', 'certificates'],
        'director'             => ['dashboard', 'budget', 'reports', 'staff', 'strategic'],
        'system-administrator' => ['dashboard', 'all'],
        'director-general'     => ['dashboard', 'all'],
        'ceo'                  => ['dashboard', 'all'],
    ];

    private function __construct() {
        $this->initSession();
        $this->loadAuthService();
        $this->buildRoleHierarchy();
    }

    public static function getInstance(): self {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function initSession(): void {
        if (session_status() === PHP_SESSION_NONE) {
            $secure = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
            $path = defined('SESSION_COOKIE_PATH') ? (string) SESSION_COOKIE_PATH : '/';
            if ($path === '') $path = '/';
            ini_set('session.use_only_cookies', '1');
            ini_set('session.cookie_httponly', '1');
            ini_set('session.cookie_samesite', 'Lax');
            ini_set('session.use_strict_mode', '1');
            ini_set('session.cookie_secure', $secure ? '1' : '0');
            if (PHP_VERSION_ID >= 70300) {
                session_set_cookie_params([
                    'lifetime' => 0,
                    'path' => $path,
                    'domain' => '',
                    'secure' => $secure,
                    'httponly' => true,
                    'samesite' => 'Lax',
                ]);
            } else {
                session_set_cookie_params(0, $path, '', $secure, true);
            }
            session_name('PHPSESSID');
            session_start();
        }
    }

    private function loadAuthService(): void {
        $authFile = __DIR__ . '/../auth-service.php';
        if (file_exists($authFile)) {
            require_once $authFile;
            if (class_exists('AuthenticationService')) {
                $this->authService = new AuthenticationService();
            }
        }
    }

    private function buildRoleHierarchy(): void {
        foreach (self::ROLE_HIERARCHY as $i => $role) {
            $this->roleHierarchy[$role] = $i;
        }
    }

    private function normalizeRole(string $role): string {
        $role = strtolower(trim($role));
        // Collapse punctuation/whitespace so "Director  Academics",
        // "Director-Academics" and "director of academics" share a key.
        $key = trim(preg_replace('/[^a-z0-9]+/', ' ', $role));

        // Map every role_name found in staff_roles (plus common legacy names)
        // onto a canonical role so permissions and dashboards resolve.
        $map = [
            'admin'                    => 'director',
            'administrator'            => 'director',
            'system administrator'     => 'system-administrator',
            'system admin'             => 'system-administrator',
            'ict administrator'        => 'system-administrator',
            'owner'                    => 'director-general',
            'director general'         => 'director-general',
            'chief executive officer'  => 'ceo',
            'director'                 => 'director',
            'director academics'       => 'director',
            'director academic'        => 'director',
            'director of academics'    => 'director',
            'director admissions'      => 'director',
            'director of admissions'   => 'director',
            'director finance'         => 'director',
            'director of finance'      => 'director',
            'director ict'             => 'director',
            'director of ict'          => 'director',
            'academic registrar'       => 'academic-registrar',
            'registrar'                => 'academic-registrar',
            'school principal'         => 'principal',
            'principal'                => 'principal',
            'deputy principal'         => 'deputy-principal',
            'school bursar'            => 'bursar',
            'bursar'                   => 'bursar',
            'school secretary'         => 'secretary',
            'secretary'                => 'secretary',
            'school librarian'         => 'school-librarian',
            'librarian'                => 'school-librarian',
            'hr manager'               => 'hr-manager',
            'human resource manager'   => 'hr-manager',
            'head of department'       => 'head-of-department',
            'head of nursing'          => 'head-of-nursing',
            'head nursing'             => 'head-of-nursing',
            'head of midwifery'        => 'head-of-midwifery',
            'head midwifery'           => 'head-of-midwifery',
            'matron'                   => 'matron',
            'lecturer'                 => 'lecturer',
            'lecturers'                => 'lecturer',
            'senior lecturer'          => 'lecturer',
            'senior lecturers'         => 'lecturer',
            'teacher'                  => 'lecturer',
            'teachers'                 => 'lecturer',
            'tutor'                    => 'lecturer',
            'student'                  => 'student',
            'students'                 => 'student',
            'non teaching staff'       => 'non-teaching-staff',
            'non-teaching-staff'       => 'non-teaching-staff',
            'support staff'            => 'non-teaching-staff',
            'alumni relations officer' => 'non-teaching-staff',
            'computer lab manager'     => 'non-teaching-staff',
            'skills lab manager'       => 'non-teaching-staff',
            'skills lab technician'    => 'non-teaching-staff',
            'driver'                   => 'non-teaching-staff',
            'events coordinator'       => 'non-teaching-staff',
            'guild president'          => 'non-teaching-staff',
            'security officer'         => 'non-teaching-staff',
            'sickbay nurse'            => 'non-teaching-staff',
            'storekeeper'              => 'non-teaching-staff',
            'warden'                   => 'non-teaching-staff',
        ];
        if (isset($map[$key])) {
            return $map[$key];
        }
        // Preserve already-canonical values and genuinely unknown roles.
        return $role;
    }

    // ── Authentication ──

    public function isAuthenticated(): bool {
        return !empty($_SESSION['user_id']);
    }

    public function getUserType(): string {
        return $_SESSION['type'] ?? '';
    }

    public function getUserId(): ?int {
        return isset($_SESSION['user_id']) ? (int)$_SESSION['user_id'] : null;
    }

    public function getRole(): string {
        return $this->normalizeRole($_SESSION['role'] ?? '');
    }

    public function getUser(): array {
        if ($this->authService) {
            return $this->authService->getCurrentUser();
        }
        return [
            'id' => $_SESSION['user_id'] ?? 0,
            'full_name' => $_SESSION['full_name'] ?? 'User',
            'email' => $_SESSION['email'] ?? '',
            'role' => $this->getRole(),
            'type' => $this->getUserType(),
        ];
    }

    /**
     * True when the current request is being served by the JSON API router
     * (api/index.php). Used so API clients receive JSON errors instead of an
     * HTML login redirect that the React frontend cannot interpret.
     */
    private function isApiRequest(): bool {
        $script = str_replace('\\', '/', (string)($_SERVER['SCRIPT_NAME'] ?? ''));
        if (stripos($script, '/api/') !== false) {
            return true;
        }
        $uri = str_replace('\\', '/', (string)($_SERVER['REQUEST_URI'] ?? ''));
        if (preg_match('#/api(/|$|\?)#i', $uri)) {
            return true;
        }
        $accept = (string)($_SERVER['HTTP_ACCEPT'] ?? '');
        return stripos($accept, 'application/json') !== false;
    }

    public function requireAuth(): void {
        if (!$this->isAuthenticated()) {
            if ($this->isApiRequest()) {
                Response::unauthorized('Authentication required');
            }
            $loginUrl = $this->getUserType() === 'student' ? '../student-login.php' : '../organogram.php';
            Response::redirect($loginUrl);
        }
    }

    public function requireStaff(): void {
        $this->requireAuth();
        if ($this->getUserType() !== 'staff') {
            Response::forbidden('Staff access required');
        }
    }

    public function requireStudent(): void {
        $this->requireAuth();
        if ($this->getUserType() !== 'student') {
            Response::forbidden('Student access required');
        }
    }

    // ── RBAC ──

    public function hasRole(string $role): bool {
        return $this->getRole() === $this->normalizeRole($role);
    }

    public function hasAnyRole(array $roles): bool {
        $normalized = $this->getRole();
        foreach ($roles as $role) {
            if ($normalized === $this->normalizeRole($role)) return true;
        }
        return false;
    }

    public function hasMinRole(string $minRole): bool {
        $userLevel = $this->roleHierarchy[$this->getRole()] ?? -1;
        $minLevel = $this->roleHierarchy[$this->normalizeRole($minRole)] ?? PHP_INT_MAX;
        return $userLevel >= $minLevel;
    }

    public function hasPermission(string $module): bool {
        $role = $this->getRole();
        $cacheKey = "$role:$module";
        if (isset($this->permissionCache[$cacheKey])) {
            return $this->permissionCache[$cacheKey];
        }
        $perms = self::PERMISSIONS[$role] ?? [];
        $result = in_array('all', $perms, true) || in_array($module, $perms, true);
        $this->permissionCache[$cacheKey] = $result;
        return $result;
    }

    public function requirePermission(string $module): void {
        $this->requireStaff();
        if (!$this->hasPermission($module)) {
            $dashboard = $this->getDashboardRoute();
            if ($dashboard) {
                Response::redirect($dashboard);
            }
            Response::forbidden("Access denied: $module module requires higher privileges");
        }
    }

    public function requireRole(string $requiredRole): void {
        $this->requireStaff();
        if (!$this->hasRole($requiredRole)) {
            $dashboard = $this->getDashboardRoute();
            Response::redirect($dashboard ?: '../index.php');
        }
    }

    public function requireMinRole(string $minRole): void {
        $this->requireStaff();
        if (!$this->hasMinRole($minRole)) {
            $dashboard = $this->getDashboardRoute();
            Response::redirect($dashboard ?: '../index.php');
        }
    }

    public function getDashboardRoute(?string $role = null): string {
        $role = $this->normalizeRole($role ?? $this->getRole());
        $map = [
            'ceo' => 'dashboards/ceo.php',
            'director-general' => 'dashboards/director-general.php',
            'system-administrator' => 'dashboards/system-admin.php',
            'director' => 'dashboards/director-academics.php',
            'academic-registrar' => 'dashboards/academic-registrar.php',
            'principal' => 'dashboards/school-principal.php',
            'deputy-principal' => 'dashboards/deputy-principal.php',
            'secretary' => 'dashboards/school-secretary.php',
            'bursar' => 'dashboards/school-bursar.php',
            'hr-manager' => 'dashboards/hr-manager.php',
            'school-librarian' => 'dashboards/school-librarian.php',
            'lecturer' => 'dashboards/lecturers.php',
            'head-of-department' => 'dashboards/head-nursing.php',
            'head-of-nursing' => 'dashboards/head-nursing.php',
            'head-of-midwifery' => 'dashboards/head-midwifery.php',
            'matron' => 'dashboards/matrons.php',
            'student' => 'student_panel/index.php',
            'non-teaching-staff' => 'dashboards/non-teaching-staff.php',
        ];
        return $map[$role] ?? 'index.php';
    }

    // ── Session Management ──

    public function login(array $user, string $type): void {
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int)$user['id'];
        $_SESSION['type'] = $type;
        $_SESSION['role'] = $user['role_name'] ?? $user['role'] ?? 'staff';
        $_SESSION['full_name'] = $user['full_name'] ?? $user['name'] ?? 'User';
        $_SESSION['email'] = $user['email'] ?? '';
        $_SESSION['phone'] = $user['phone'] ?? '';
        $_SESSION['position'] = $user['position'] ?? '';
        $_SESSION['department'] = $user['department'] ?? '';
        $_SESSION['logged_in'] = true;
        $_SESSION['login_time'] = time();
        $_SESSION['last_activity'] = time();

        // Session security
        $_SESSION['user_agent'] = $_SERVER['HTTP_USER_AGENT'] ?? '';
        $_SESSION['ip_address'] = $_SERVER['REMOTE_ADDR'] ?? '';
    }

    public function logout(): void {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000,
                $params['path'], $params['domain'],
                $params['secure'], $params['httponly']
            );
        }
        session_destroy();
    }

    public function checkSessionValidity(): bool {
        if (!$this->isAuthenticated()) return false;

        // Check user agent consistency
        if (($_SESSION['user_agent'] ?? '') !== ($_SERVER['HTTP_USER_AGENT'] ?? '')) {
            $this->logout();
            return false;
        }

        // Session timeout (1 hour default)
        $timeout = $_SESSION['session_timeout'] ?? 3600;
        if ((time() - ($_SESSION['last_activity'] ?? 0)) > $timeout) {
            $this->logout();
            return false;
        }

        $_SESSION['last_activity'] = time();
        return true;
    }

    // ── CSRF Protection ──

    public function generateCsrfToken(): string {
        if (empty($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }
        return $_SESSION['csrf_token'];
    }

    public function validateCsrfToken(?string $token): bool {
        if (empty($token) || empty($_SESSION['csrf_token'])) return false;
        return hash_equals($_SESSION['csrf_token'], $token);
    }

    public function requireCsrfToken(): void {
        $token = $_POST['csrf_token'] ?? $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        if (!$this->validateCsrfToken($token)) {
            Response::error('Invalid or missing CSRF token', 403);
        }
    }

    // ── Rate Limiting ──

    public function checkRateLimit(string $action, int $maxAttempts = 5, int $windowSec = 300): bool {
        $key = "rate_limit:{$action}:" . ($this->getUserId() ?? $_SERVER['REMOTE_ADDR']);
        $attempts = $_SESSION[$key]['attempts'] ?? 0;
        $firstAttempt = $_SESSION[$key]['time'] ?? 0;

        if (time() - $firstAttempt > $windowSec) {
            $_SESSION[$key] = ['attempts' => 1, 'time' => time()];
            return true;
        }

        $_SESSION[$key]['attempts'] = $attempts + 1;
        return $_SESSION[$key]['attempts'] <= $maxAttempts;
    }

    public function requireRateLimit(string $action, int $max = 5, int $window = 300): void {
        if (!$this->checkRateLimit($action, $max, $window)) {
            Response::error("Too many attempts. Try again in " . ceil($window / 60) . " minutes.", 429);
        }
    }
}
