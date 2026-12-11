<?php
/**
 * Auth API Module — authentication endpoints
 * Routes: /api/auth/login, /api/auth/logout, /api/auth/me, /api/auth/csrf
 */
class Api_Auth {
    private EnterpriseAuth $auth;

    public function __construct(EnterpriseAuth $auth) {
        $this->auth = $auth;
    }

    public function login(): void {
        $data = $this->readInput();
        $type = strtolower((string) Validator::sanitize($data['type'] ?? 'staff', 'string'));
        $identifier = trim((string) ($data['email'] ?? $data['identifier'] ?? $data['index_number'] ?? ''));
        $password = (string) ($data['password'] ?? '');

        // Staff identifiers are emails; student identifiers may be index numbers (with slashes)
        // or emails, so only normalise the email case for staff.
        if ($type !== 'student') {
            $identifier = (string) Validator::sanitize($identifier, 'email');
        }

        if ($identifier === '' || $password === '') {
            Response::error('Email and password are required');
        }

        require_once __DIR__ . '/../../auth-service.php';
        $authService = new AuthenticationService();
        $result = $authService->authenticate($identifier, $password, $type);

        if (!$result['success']) {
            $status = $this->failureStatus((string) ($result['code'] ?? ''), (string) ($result['message'] ?? ''));
            Response::error($result['message'] ?? 'Authentication failed', $status);
        }

        $this->auth->login($result['user'], $type);
        Response::success([
            'user' => $this->auth->getUser(),
            'token' => $this->auth->generateCsrfToken(),
        ], 'Login successful');
    }

    public function logout(): void {
        $this->auth->logout();
        Response::success(null, 'Logged out');
    }

    public function me(): void {
        if (!$this->auth->isAuthenticated()) {
            Response::success([
                'authenticated' => false,
                'user' => null,
                'role' => null,
                'permissions' => [],
            ], 'Not authenticated');
        }
        Response::success([
            'authenticated' => true,
            'user' => $this->auth->getUser(),
            'role' => $this->auth->getRole(),
            'permissions' => $this->getUserPermissions(),
        ]);
    }

    public function csrf(): void {
        $token = $this->auth->generateCsrfToken();
        Response::success(['csrf_token' => $token]);
    }

    /**
     * Read the request body regardless of content type. Supports JSON payloads
     * (the React client) and classic form posts (legacy pages).
     */
    private function readInput(): array {
        $raw = file_get_contents('php://input');
        if (is_string($raw) && trim($raw) !== '') {
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                return $decoded;
            }
            parse_str($raw, $form);
            if (!empty($form)) {
                return $form;
            }
        }
        return is_array($_POST) ? $_POST : [];
    }

    /**
     * Map an authentication failure to a meaningful HTTP status so the client
     * can distinguish bad credentials from database/hosting outages.
     */
    private function failureStatus(string $code, string $message): int {
        $code = strtolower(trim($code));
        $message = strtolower($message);

        if ($code === 'db_unavailable' || $code === 'server_error') {
            return 503;
        }
        if ($code === 'locked') {
            return 423;
        }
        if ($code === 'inactive' || $code === 'forbidden') {
            return 403;
        }
        if ($code === 'validation') {
            return 422;
        }
        if ($code === 'invalid_credentials') {
            return 401;
        }

        // Fallback heuristics for legacy messages without a code.
        if (strpos($message, 'database') !== false || strpos($message, 'connect') !== false
            || strpos($message, 'mysql') !== false || strpos($message, 'unavailable') !== false) {
            return 503;
        }
        if (strpos($message, 'locked') !== false) {
            return 423;
        }
        if (strpos($message, 'inactive') !== false || strpos($message, 'disabled') !== false) {
            return 403;
        }
        return 401;
    }

    private function getUserPermissions(): array {
        $allModules = ['dashboard', 'students', 'staff', 'fees', 'payments', 'ledger',
                       'payroll', 'reports', 'tax', 'library', 'attendance', 'marks',
                       'exams', 'transcripts', 'graduation', 'discipline', 'communications',
                       'inventory', 'budget', 'recruitment', 'appraisals'];
        $result = [];
        foreach ($allModules as $module) {
            $result[$module] = $this->auth->hasPermission($module);
        }
        return $result;
    }
}
