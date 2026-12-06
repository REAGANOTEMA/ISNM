<?php
/**
 * Dashboard API Module
 * Role-aware dashboard data for the React + TypeScript frontend.
 *
 * Routes:
 *   GET /api/dashboard/overview  — user, role modules, real stats, announcements
 *   GET /api/dashboard/modules   — grouped role-specific modules only
 *   GET /api/dashboard/module    — inline read-only data for a single module
 *
 * All data is read from the existing system / website databases through the
 * canonical connection helpers. Nothing is written, dropped or reset here.
 * The module lists come from includes/module_config.php so every role keeps the
 * exact same modules the legacy PHP dashboards exposed.
 */
class Api_Dashboard
{
    private EnterpriseAuth $auth;

    public function __construct($auth = null)
    {
        $this->auth = $auth instanceof EnterpriseAuth ? $auth : EnterpriseAuth::getInstance();
    }

    /** GET /api/dashboard/overview */
    public function overview(): void
    {
        $this->auth->requireAuth();
        $this->requireGet();

        require_once __DIR__ . '/../../includes/module_config.php';

        $roleRaw   = (string) ($_SESSION['role'] ?? '');
        $type      = (string) ($_SESSION['type'] ?? '');
        $isStudent = $type === 'student';

        $user = [
            'id'         => isset($_SESSION['user_id']) ? (int) $_SESSION['user_id'] : null,
            'full_name'  => (string) ($_SESSION['full_name'] ?? ($isStudent ? 'Student' : 'User')),
            'email'      => (string) ($_SESSION['email'] ?? ''),
            'role'       => $roleRaw,
            'type'       => $type,
            'position'   => (string) ($_SESSION['position'] ?? ''),
            'department' => (string) ($_SESSION['department'] ?? ''),
        ];

        $groups = $this->buildGroups($roleRaw, $isStudent);
        $stats  = $this->buildStats($roleRaw, $isStudent);
        $chart  = $this->enrollmentChart($isStudent);

        Response::success([
            'user'          => $user,
            'roleTitle'     => $this->roleTitle($roleRaw, $isStudent),
            'isStudent'     => $isStudent,
            'groups'        => $groups,
            'stats'         => $stats,
            'chart'         => $chart,
            'announcements' => $this->announcements(5),
            'notifications' => $this->notificationCount(),
            'activity'      => $this->buildActivity($isStudent),
            'generatedAt'   => date('c'),
        ], 'Dashboard loaded');
    }

    /** GET /api/dashboard/modules */
    public function modules(): void
    {
        $this->auth->requireAuth();
        $this->requireGet();

        require_once __DIR__ . '/../../includes/module_config.php';

        $roleRaw   = (string) ($_SESSION['role'] ?? '');
        $isStudent = ($_SESSION['type'] ?? '') === 'student';

        Response::success([
            'role'       => $roleRaw,
            'roleTitle'  => $this->roleTitle($roleRaw, $isStudent),
            'isStudent'  => $isStudent,
            'groups'     => $this->buildGroups($roleRaw, $isStudent),
        ], 'Modules loaded');
    }

    /** GET /api/dashboard/module?key=students&title=... */
    public function module(): void
    {
        $this->auth->requireAuth();
        $this->requireGet();

        $key   = isset($_GET['key']) ? preg_replace('/[^a-z0-9_-]/i', '', (string) $_GET['key']) : '';
        $title = isset($_GET['title']) ? trim(strip_tags((string) $_GET['title'])) : 'Module';
        $route = isset($_GET['route']) ? trim((string) $_GET['route']) : '';
        $isStudent = ($_SESSION['type'] ?? '') === 'student';

        $payload = [
            'key'     => $key,
            'title'   => $title,
            'route'   => $route,
            'href'    => $this->resolveHref($route),
            'kind'    => 'info',
            'columns' => [],
            'rows'    => [],
            'summary' => [],
            'note'    => null,
        ];

        $data = $this->moduleData($key, $title, $isStudent);
        if ($data !== null) {
            $payload = array_merge($payload, $data);
        }

        Response::success(['module' => $payload], 'Module loaded');
    }

    /* --------------------------------------------------------------------- */
    /* Module lists                                                          */
    /* --------------------------------------------------------------------- */

    private function buildGroups(string $roleRaw, bool $isStudent): array
    {
        $groups = [];
        if (function_exists('getFilteredModules')) {
            $filtered = getFilteredModules($roleRaw !== '' ? $roleRaw : ($isStudent ? 'student' : 'staff'));
            foreach ($filtered as $group) {
                $children = [];
                foreach ($group['children'] as $child) {
                    $children[] = [
                        'title' => (string) $child['title'],
                        'key'   => $this->slug($child['title']),
                        'route' => (string) $child['route'],
                        'href'  => $this->resolveHref((string) $child['route']),
                    ];
                }
                if ($children) {
                    $groups[] = [
                        'title'    => (string) $group['title'],
                        'icon'     => (string) ($group['icon'] ?? 'fas fa-circle'),
                        'children' => $children,
                    ];
                }
            }
        }

        if (!$groups) {
            $groups = $this->fallbackGroups($isStudent);
        }

        return $groups;
    }

    private function fallbackGroups(bool $isStudent): array
    {
        if ($isStudent) {
            return [[
                'title'    => 'My Portal',
                'icon'     => 'fas fa-user-circle',
                'children' => [
                    ['title' => 'My Profile',      'key' => 'my-profile',      'route' => 'student.php', 'href' => $this->resolveHref('student.php')],
                    ['title' => 'My Results',      'key' => 'my-results',      'route' => '../student-results.php', 'href' => $this->resolveHref('../student-results.php')],
                    ['title' => 'My Fees',         'key' => 'my-fees',         'route' => '../student-fees.php', 'href' => $this->resolveHref('../student-fees.php')],
                    ['title' => 'My Timetable',    'key' => 'my-timetable',    'route' => '../student-timetable.php', 'href' => $this->resolveHref('../student-timetable.php')],
                    ['title' => 'Library Portal',  'key' => 'library-portal',  'route' => '../student-library-portal.php', 'href' => $this->resolveHref('../student-library-portal.php')],
                ],
            ]];
        }

        return [[
            'title'    => 'Workspace',
            'icon'     => 'fas fa-chart-pie',
            'children' => [
                ['title' => 'My Profile',     'key' => 'my-profile',     'route' => 'staff_profile_management.php', 'href' => $this->resolveHref('staff_profile_management.php')],
                ['title' => 'Notifications',  'key' => 'notifications',  'route' => '../notifications.php', 'href' => $this->resolveHref('../notifications.php')],
                ['title' => 'Announcements',  'key' => 'announcements',  'route' => 'student-announcements.php', 'href' => $this->resolveHref('student-announcements.php')],
            ],
        ]];
    }

    /* --------------------------------------------------------------------- */
    /* Stats                                                                 */
    /* --------------------------------------------------------------------- */

    private function buildStats(string $roleRaw, bool $isStudent): array
    {
        $stats = [];

        if ($isStudent) {
            return $this->studentStats();
        }

        $system = getSystemConnection();
        if (!$system instanceof mysqli) {
            return [[
                'label' => 'System',
                'value' => 'Offline',
                'hint'  => 'Database unavailable — please contact ICT',
                'tone'  => 'warning',
            ]];
        }

        $students = $this->count($system, "SELECT COUNT(*) c FROM students WHERE status NOT IN ('Archived','Inactive','Deleted')");
        $staff    = $this->count($system, "SELECT COUNT(*) c FROM staff WHERE status = 'Active' OR is_active = 1");
        $programs = $this->count($system, "SELECT COUNT(*) c FROM academic_programs WHERE status = 'Active' OR status IS NULL");
        $pending  = $this->count($system, "SELECT COUNT(*) c FROM student_applications WHERE LOWER(COALESCE(status,'')) IN ('pending','submitted','new','under review','in review')");

        $stats[] = ['label' => 'Active Students',   'value' => $students, 'hint' => 'Currently enrolled', 'tone' => 'navy',  'icon' => 'users'];
        $stats[] = ['label' => 'Active Staff',      'value' => $staff,    'hint' => 'Current workforce',  'tone' => 'blue',  'icon' => 'badge'];
        $stats[] = ['label' => 'Programmes',        'value' => $programs, 'hint' => 'Active programmes',  'tone' => 'green', 'icon' => 'book'];
        $stats[] = ['label' => 'Pending Applications', 'value' => $pending, 'hint' => 'Awaiting review',  'tone' => 'gold',  'icon' => 'clipboard'];

        if ($this->canSeeFinance($roleRaw)) {
            $billed  = $this->count($system, "SELECT COALESCE(SUM(net_amount),0) c FROM student_invoices");
            $paid    = $this->count($system, "SELECT COALESCE(SUM(amount_paid),0) c FROM student_invoices");
            $balance = max(0, $billed - $paid);
            $stats[] = ['label' => 'Total Billed',   'value' => $this->money($billed),  'hint' => 'All invoices',   'tone' => 'navy',  'icon' => 'wallet'];
            $stats[] = ['label' => 'Collected',      'value' => $this->money($paid),    'hint' => 'Amount received','tone' => 'green', 'icon' => 'trending'];
            $stats[] = ['label' => 'Outstanding',    'value' => $this->money($balance), 'hint' => 'Balance due',    'tone' => 'red',   'icon' => 'alert'];
        }

        return $stats;
    }

    private function studentStats(): array
    {
        $system = getSystemConnection();
        if (!$system instanceof mysqli) {
            return [];
        }
        $id = (int) ($_SESSION['user_id'] ?? 0);
        if ($id <= 0) return [];

        $stats = [];
        $row = $this->firstRow($system, "SELECT full_name, index_number, program, status FROM students WHERE id = $id LIMIT 1");
        if ($row) {
            $stats[] = ['label' => 'Student',        'value' => (string) ($row['full_name'] ?: 'Student'), 'hint' => (string) ($row['index_number'] ?: ''), 'tone' => 'navy', 'icon' => 'user'];
            $stats[] = ['label' => 'Programme',      'value' => (string) ($row['program'] ?: '—'),          'hint' => 'Current programme', 'tone' => 'blue', 'icon' => 'book'];
            $stats[] = ['label' => 'Status',         'value' => (string) ($row['status'] ?: 'Active'),      'hint' => 'Enrolment status', 'tone' => 'green', 'icon' => 'check'];
        }
        $balance = $this->firstRow($system, "SELECT COALESCE(SUM(balance),0) bal FROM student_invoices WHERE student_id = $id");
        if ($balance) {
            $stats[] = ['label' => 'Fee Balance', 'value' => $this->money((float) $balance['bal']), 'hint' => 'Outstanding fees', 'tone' => 'gold', 'icon' => 'wallet'];
        }
        return $stats;
    }

    private function enrollmentChart(bool $isStudent): array
    {
        $empty = ['labels' => [], 'values' => []];
        if ($isStudent) return $empty;
        $system = getSystemConnection();
        if (!$system instanceof mysqli) return $empty;

        $rows = $this->allRows($system,
            "SELECT COALESCE(program,'Unassigned') label, COUNT(*) total
             FROM students
             WHERE status NOT IN ('Archived','Inactive','Deleted')
             GROUP BY COALESCE(program,'Unassigned')
             ORDER BY total DESC
             LIMIT 8");
        $labels = [];
        $values = [];
        foreach ($rows as $r) {
            $labels[] = (string) $r['label'];
            $values[] = (int) $r['total'];
        }
        return ['labels' => $labels, 'values' => $values];
    }

    /* --------------------------------------------------------------------- */
    /* Announcements / notifications / activity                              */
    /* --------------------------------------------------------------------- */

    private function announcements(int $limit): array
    {
        $website = getWebsiteConnection();
        if (!$website instanceof mysqli) return [];
        $limit = max(1, min($limit, 20));
        $rows = $this->allRows($website,
            "SELECT id, title, body, priority, created_at
             FROM announcements
             WHERE is_active = 1
               AND (expires_at IS NULL OR expires_at >= CURDATE())
               AND (target_audience IS NULL OR target_audience <> 'Staff')
             ORDER BY created_at DESC, id DESC
             LIMIT $limit");
        $out = [];
        foreach ($rows as $r) {
            $out[] = [
                'id'          => (int) $r['id'],
                'title'       => (string) $r['title'],
                'body'        => (string) ($r['body'] ?? ''),
                'priority'    => (string) ($r['priority'] ?? 'Normal'),
                'publishedAt' => (string) ($r['created_at'] ?? ''),
            ];
        }
        return $out;
    }

    private function notificationCount(): int
    {
        if (($this->auth->getUserType()) === 'student') return 0;
        $system = getSystemConnection();
        if (!$system instanceof mysqli) return 0;
        $id = (int) ($this->auth->getUserId() ?? 0);
        if ($id <= 0) return 0;
        return $this->count($system, "SELECT COUNT(*) c FROM staff_notifications WHERE staff_id = $id AND is_read = 0");
    }

    private function buildActivity(bool $isStudent): array
    {
        $system = getSystemConnection();
        if (!$system instanceof mysqli) return [];
        $id = (int) ($this->auth->getUserId() ?? 0);

        if (!$isStudent && $id > 0) {
            $rows = $this->allRows($system,
                "SELECT title, message, created_at, is_read
                 FROM staff_notifications
                 WHERE staff_id = $id
                 ORDER BY created_at DESC
                 LIMIT 6");
            $out = [];
            foreach ($rows as $r) {
                $out[] = [
                    'title' => (string) ($r['title'] ?? 'Notification'),
                    'body'  => (string) ($r['message'] ?? ''),
                    'date'  => (string) ($r['created_at'] ?? ''),
                    'read'  => (int) ($r['is_read'] ?? 0) === 1,
                ];
            }
            return $out;
        }
        return [];
    }

    /* --------------------------------------------------------------------- */
    /* Per-module inline data (read-only)                                    */
    /* --------------------------------------------------------------------- */

    private function moduleData(string $key, string $title, bool $isStudent): ?array
    {
        $k = $key . ' ' . $this->slug($title);
        $system = getSystemConnection();

        if ($this->contains($k, ['student-management', 'student-records', 'student-directory', 'student-search', 'student-lookup', 'student-management'])) {
            if ($isStudent || !$system instanceof mysqli) return null;
            $rows = $this->allRows($system,
                "SELECT id, full_name, index_number, program, status
                 FROM students WHERE status NOT IN ('Deleted') ORDER BY id DESC LIMIT 40");
            return [
                'kind'    => 'table',
                'columns' => [
                    ['key' => 'full_name',    'label' => 'Student'],
                    ['key' => 'index_number', 'label' => 'Index No.'],
                    ['key' => 'program',      'label' => 'Programme'],
                    ['key' => 'status',       'label' => 'Status'],
                ],
                'rows'    => $rows,
                'note'    => 'Showing the 40 most recent student records.',
            ];
        }

        if ($this->contains($k, ['staff-directory', 'staff-overview', 'staff-lookup', 'staff-management'])) {
            if ($isStudent || !$system instanceof mysqli) return null;
            $rows = $this->allRows($system,
                "SELECT s.full_name, s.position, s.department, COALESCE(sr.role_name, s.position) AS role_name, s.status
                 FROM staff s LEFT JOIN staff_roles sr ON s.role_id = sr.id
                 ORDER BY s.full_name ASC LIMIT 60");
            return [
                'kind'    => 'table',
                'columns' => [
                    ['key' => 'full_name',   'label' => 'Staff'],
                    ['key' => 'role_name',   'label' => 'Role'],
                    ['key' => 'department',  'label' => 'Department'],
                    ['key' => 'status',      'label' => 'Status'],
                ],
                'rows'    => $rows,
                'note'    => 'Current staff directory.',
            ];
        }

        if ($this->contains($k, ['programmes', 'program-management', 'programs', 'academic-programs'])) {
            if (!$system instanceof mysqli) return null;
            $rows = $this->allRows($system,
                "SELECT program_code, program_name, program_type, duration_years, total_fee
                 FROM academic_programs ORDER BY program_name ASC");
            return [
                'kind'    => 'table',
                'columns' => [
                    ['key' => 'program_name',  'label' => 'Programme'],
                    ['key' => 'program_code',  'label' => 'Code'],
                    ['key' => 'program_type',  'label' => 'Type'],
                    ['key' => 'duration_years','label' => 'Years'],
                ],
                'rows'    => $rows,
                'note'    => 'Active academic programmes.',
            ];
        }

        if ($this->contains($k, ['announcement'])) {
            return ['kind' => 'list', 'rows' => $this->announcements(10), 'note' => 'Latest public announcements.'];
        }

        if ($this->contains($k, ['notification'])) {
            if ($isStudent) return null;
            $rows = $this->buildActivity(false);
            return ['kind' => 'list', 'rows' => $rows, 'note' => 'Your recent notifications.'];
        }

        if ($this->contains($k, ['fees', 'student-fees', 'bursar', 'payments', 'financial'])) {
            if ($isStudent || !$this->canSeeFinance((string) ($_SESSION['role'] ?? '')) || !$system instanceof mysqli) {
                return null;
            }
            $summary = $this->firstRow($system, "SELECT COUNT(*) invoices, COALESCE(SUM(net_amount),0) billed, COALESCE(SUM(amount_paid),0) paid, COALESCE(SUM(balance),0) balance FROM student_invoices");
            return [
                'kind'    => 'summary',
                'summary' => [
                    ['label' => 'Invoices',    'value' => (string) ($summary['invoices'] ?? '0')],
                    ['label' => 'Billed',      'value' => $this->money((float) ($summary['billed'] ?? 0))],
                    ['label' => 'Collected',   'value' => $this->money((float) ($summary['paid'] ?? 0))],
                    ['label' => 'Outstanding', 'value' => $this->money((float) ($summary['balance'] ?? 0))],
                ],
                'note'    => 'Financial summary across all student invoices.',
            ];
        }

        return null;
    }

    /* --------------------------------------------------------------------- */
    /* Helpers                                                               */
    /* --------------------------------------------------------------------- */

    private function requireGet(): void
    {
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
            Response::methodNotAllowed('GET');
        }
    }

    private function roleTitle(string $roleRaw, bool $isStudent): string
    {
        $role = trim($roleRaw);
        if ($role === '') $role = $isStudent ? 'Student' : 'Staff';
        return $role;
    }

    private function canSeeFinance(string $roleRaw): bool
    {
        $r = strtolower($roleRaw);
        foreach (['bursar', 'finance', 'accountant', 'director general', 'ceo', 'director'] as $needle) {
            if (strpos($r, $needle) !== false) return true;
        }
        return false;
    }

    private function resolveHref(string $route): string
    {
        $route = trim($route);
        if ($route === '') return '';
        if (preg_match('#^https?://#i', $route)) return $route;
        if (strpos($route, '../') === 0) {
            return ltrim(substr($route, 3), '/');
        }
        return 'dashboards/' . ltrim($route, '/');
    }

    private function slug(string $value): string
    {
        $value = strtolower(trim($value));
        $value = preg_replace('/[^a-z0-9]+/', '-', $value);
        return trim((string) $value, '-');
    }

    private function contains(string $haystack, array $needles): bool
    {
        foreach ($needles as $n) {
            if ($n !== '' && strpos($haystack, $n) !== false) return true;
        }
        return false;
    }

    private function money(float $value): string
    {
        return 'UGX ' . number_format($value, 0);
    }

    private function count(mysqli $conn, string $sql): int
    {
        $row = $this->firstRow($conn, $sql);
        return $row ? (int) reset($row) : 0;
    }

    private function firstRow(mysqli $conn, string $sql): ?array
    {
        $result = @$conn->query($sql);
        if (!$result) return null;
        $row = $result->fetch_assoc();
        return $row ?: null;
    }

    private function allRows(mysqli $conn, string $sql): array
    {
        $result = @$conn->query($sql);
        if (!$result) return [];
        $rows = [];
        while ($row = $result->fetch_assoc()) {
            $rows[] = $row;
        }
        return $rows;
    }
}
