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
        $range     = $this->resolveRange();

        $user = [
            'id'         => isset($_SESSION['user_id']) ? (int) $_SESSION['user_id'] : null,
            'full_name'  => (string) ($_SESSION['full_name'] ?? ($isStudent ? 'Student' : 'User')),
            'email'      => (string) ($_SESSION['email'] ?? ''),
            'role'       => $roleRaw,
            'type'       => $type,
            'position'   => (string) ($_SESSION['position'] ?? ''),
            'department' => (string) ($_SESSION['department'] ?? ''),
        ];

        $groups    = $this->buildGroups($roleRaw, $isStudent);
        $stats     = $this->buildStats($roleRaw, $isStudent);
        $workspace = $this->workspaceProfile($roleRaw, $isStudent);
        $chart     = $this->enrollmentChart($isStudent);
        $analytics = $this->buildAnalytics($roleRaw, $isStudent, $workspace, $range);

        if (!$isStudent) {
            $domainStats = $this->buildDomainStats((string) ($workspace['domainKey'] ?? ''), $roleRaw);
            if ($domainStats) {
                $stats = $domainStats;
            }
        }

        Response::success([
            'user'          => $user,
            'roleTitle'     => $this->roleTitle($roleRaw, $isStudent),
            'isStudent'     => $isStudent,
            'workspace'     => $workspace,
            'groups'        => $groups,
            'stats'         => $stats,
            'chart'         => $chart,
            'analytics'     => $analytics,
            'announcements' => $this->announcements(5),
            'notifications' => $this->notificationCount(),
            'activity'      => $this->buildActivity($isStudent),
            'generatedAt'   => date('c'),
        ], 'Dashboard loaded');
    }

    /** GET /api/dashboard/analytics */
    public function analytics(): void
    {
        $this->auth->requireAuth();
        $this->requireGet();
        require_once __DIR__ . '/../../includes/module_config.php';

        $roleRaw   = (string) ($_SESSION['role'] ?? '');
        $isStudent = (($_SESSION['type'] ?? '') === 'student');
        $workspace = $this->workspaceProfile($roleRaw, $isStudent);
        $range     = $this->resolveRange();
        $analytics = $this->buildAnalytics($roleRaw, $isStudent, $workspace, $range);

        Response::success([
            'analytics'   => $analytics,
            'workspace'   => $workspace,
            'roleTitle'   => $this->roleTitle($roleRaw, $isStudent),
            'generatedAt' => date('c'),
        ], 'Analytics loaded');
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

    /** GET /api/dashboard/module?key=students */
    public function module(): void
    {
        $this->auth->requireAuth();
        $this->requireGet();

        require_once __DIR__ . '/../../includes/module_config.php';

        $roleRaw   = (string) ($_SESSION['role'] ?? '');
        $isStudent = ($_SESSION['type'] ?? '') === 'student';
        $rawKey    = isset($_GET['key']) ? (string) $_GET['key'] : '';
        $key       = $this->normalizeKey($rawKey);

        // The client may only open modules that the server has already decided
        // this role is allowed to see. Never trust a client-supplied route.
        $allowed = [];
        foreach ($this->buildGroups($roleRaw, $isStudent) as $group) {
            foreach ($group['children'] as $child) {
                if (!isset($allowed[$child['key']])) {
                    $allowed[$child['key']] = $child;
                }
            }
        }

        if ($key === '' || !isset($allowed[$key])) {
            $matched = $this->matchAllowedKey($rawKey, $allowed);
            if ($matched === null) {
                Response::forbidden('This module is not available for your role.');
            }
            $key = $matched;
        }

        $module = $allowed[$key];
        $title  = (string) $module['title'];
        $route  = (string) $module['route'];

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

    /**
     * Describe the role's home department/workspace. Presentation only — it does
     * not grant any access; module access remains governed by module_config.php.
     */
    private function workspaceProfile(string $roleRaw, bool $isStudent): array
    {
        if ($isStudent) {
            return [
                'domainKey'   => 'student',
                'label'       => 'Student Portal',
                'level'       => 'student',
                'description' => 'Your personal academic, financial and campus self-service workspace.',
            ];
        }

        $r = strtolower(trim($roleRaw));
        $map = [
            ['keys' => ['director general', 'ceo', 'system admin'], 'domainKey' => 'executive', 'label' => 'Executive Office', 'level' => 'executive',
             'description' => 'Institution-wide oversight, approvals and strategic reporting for authorised senior offices.'],
            ['keys' => ['school principal', 'principal', 'deputy'], 'domainKey' => 'academic_leadership', 'label' => 'Academic Leadership', 'level' => 'management',
             'description' => 'Teaching, examinations, student progress and academic quality oversight.'],
            ['keys' => ['registrar', 'admissions'], 'domainKey' => 'registry', 'label' => 'Registry & Admissions', 'level' => 'management',
             'description' => 'Applicant, student record, registration and academic documentation services.'],
            ['keys' => ['bursar', 'finance', 'accountant'], 'domainKey' => 'finance', 'label' => 'Finance & Bursary', 'level' => 'management',
             'description' => 'Student accounts, collections, budgets, expenditure and financial reporting.'],
            ['keys' => ['ict', 'computer lab', 'lab manager', 'system admin'], 'domainKey' => 'ict', 'label' => 'ICT & Digital Services', 'level' => 'operational',
             'description' => 'Systems, networks, support tickets, assets and institutional technology administration.'],
            ['keys' => ['hr', 'human resource'], 'domainKey' => 'hr', 'label' => 'Human Resources', 'level' => 'operational',
             'description' => 'Staff records, leave, appraisals, recruitment and personnel administration.'],
            ['keys' => ['librarian', 'library'], 'domainKey' => 'library', 'label' => 'Library Services', 'level' => 'operational',
             'description' => 'Book catalogue, circulation, members and digital learning resources.'],
            ['keys' => ['nursing', 'midwifery', 'lecturer', 'academics', 'head', 'senior'], 'domainKey' => 'academics', 'label' => 'Academic Affairs', 'level' => 'operational',
             'description' => 'Programmes, courses, clinical placement and assessment for your department.'],
            ['keys' => ['matron', 'warden', 'sickbay', 'nurse'], 'domainKey' => 'welfare', 'label' => 'Student Welfare & Health', 'level' => 'operational',
             'description' => 'Student welfare, hostel life, discipline and health services.'],
            ['keys' => ['store', 'storekeeper', 'inventory'], 'domainKey' => 'stores', 'label' => 'Stores & Procurement', 'level' => 'operational',
             'description' => 'Stock, requisitions, suppliers and institutional assets.'],
            ['keys' => ['security', 'driver'], 'domainKey' => 'security', 'label' => 'Security & Transport', 'level' => 'operational',
             'description' => 'Access control, visitor records, fleet and trip operations.'],
            ['keys' => ['secretary'], 'domainKey' => 'administration', 'label' => 'General Administration', 'level' => 'operational',
             'description' => 'Correspondence, meetings, appointments and administrative records.'],
            ['keys' => ['guild'], 'domainKey' => 'student_government', 'label' => 'Student Government', 'level' => 'student',
             'description' => 'Student leadership, representation and campus activities.'],
            ['keys' => ['events'], 'domainKey' => 'events', 'label' => 'Events & Activities', 'level' => 'operational',
             'description' => 'Institutional events, schedules and attendance.'],
            ['keys' => ['alumni'], 'domainKey' => 'alumni', 'label' => 'Alumni Relations', 'level' => 'operational',
             'description' => 'Alumni engagement, contributions and opportunities.'],
        ];

        foreach ($map as $entry) {
            foreach ($entry['keys'] as $needle) {
                if ($needle !== '' && strpos($r, $needle) !== false) {
                    return [
                        'domainKey'   => $entry['domainKey'],
                        'label'       => $entry['label'],
                        'level'       => $entry['level'],
                        'description' => $entry['description'],
                    ];
                }
            }
        }

        return [
            'domainKey'   => 'general',
            'label'       => 'ISNM Workspace',
            'level'       => 'operational',
            'description' => 'Your authorised institutional workspace.',
        ];
    }

    /**
     * Department-relevant KPI tiles. Every count is wrapped so a missing table
     * or column can never break the dashboard — it simply reads zero.
     */
    private function buildDomainStats(string $domainKey, string $roleRaw): ?array
    {
        $system = getSystemConnection();
        if (!$system instanceof mysqli) {
            return [[
                'label' => 'System',
                'value' => 'Offline',
                'hint'  => 'Database unavailable — contact ICT',
                'tone'  => 'warning',
                'icon'  => 'alert',
            ]];
        }

        $stat = function (string $label, $value, string $hint, string $tone, string $icon): array {
            return ['label' => $label, 'value' => $value, 'hint' => $hint, 'tone' => $tone, 'icon' => $icon];
        };
        $n = function (string $table) use ($system): int {
            return $this->countTable($system, $table);
        };

        switch ($domainKey) {
            case 'registry':
                return [
                    $stat('Students', $n('students'), 'Enrolled records', 'navy', 'users'),
                    $stat('Applications', $n('student_applications'), 'All applications', 'blue', 'clipboard'),
                    $stat('Programmes', $n('academic_programs'), 'Academic programmes', 'green', 'book'),
                    $stat('Requirements', $n('student_requirements'), 'Requirement records', 'gold', 'check'),
                ];
            case 'finance':
                $sum = $this->safeFirstRow($system,
                    "SELECT COUNT(*) invoices, COALESCE(SUM(net_amount),0) billed, COALESCE(SUM(amount_paid),0) paid, COALESCE(SUM(balance),0) balance FROM student_invoices");
                if (!$sum) break;
                return [
                    $stat('Invoices', (string) ($sum['invoices'] ?? '0'), 'Student invoices', 'navy', 'wallet'),
                    $stat('Billed', $this->money((float) ($sum['billed'] ?? 0)), 'Total assessed', 'blue', 'trending'),
                    $stat('Collected', $this->money((float) ($sum['paid'] ?? 0)), 'Amount received', 'green', 'trending'),
                    $stat('Outstanding', $this->money((float) ($sum['balance'] ?? 0)), 'Balance due', 'red', 'alert'),
                ];
            case 'ict':
                return [
                    $stat('Support Tickets', $n('ict_support_tickets'), 'Help desk queue', 'navy', 'clipboard'),
                    $stat('Managed Assets', $n('ict_assets'), 'ICT asset register', 'blue', 'monitor'),
                    $stat('System Alerts', $n('ict_system_alerts'), 'Recorded alerts', 'gold', 'alert'),
                    $stat('Staff Online Base', $n('staff'), 'Staff accounts', 'green', 'badge'),
                ];
            case 'hr':
                return [
                    $stat('Staff', $n('staff'), 'Personnel records', 'navy', 'badge'),
                    $stat('Leave Requests', $n('leave_requests'), 'Recorded requests', 'blue', 'calendar'),
                    $stat('Appraisals', $n('staff_appraisals'), 'Performance records', 'green', 'check'),
                    $stat('Departments', $n('departments'), 'Institutional units', 'gold', 'building'),
                ];
            case 'library':
                return [
                    $stat('Books', $n('library_books'), 'Catalogue titles', 'navy', 'book'),
                    $stat('Members', $n('library_members'), 'Registered members', 'blue', 'users'),
                    $stat('Borrowing', $n('library_borrowing'), 'Circulation records', 'green', 'clipboard'),
                    $stat('Fines', $n('library_fines'), 'Fine records', 'gold', 'wallet'),
                ];
            case 'stores':
                return [
                    $stat('Inventory Items', $n('inventory_items'), 'Stock records', 'navy', 'building'),
                    $stat('Store Requests', $n('store_requests'), 'Requisition records', 'blue', 'clipboard'),
                    $stat('Suppliers', $n('suppliers'), 'Registered vendors', 'green', 'handshake'),
                    $stat('Assets', $n('assets'), 'Asset register', 'gold', 'monitor'),
                ];
            case 'welfare':
                return [
                    $stat('Students', $n('students'), 'Enrolled records', 'navy', 'users'),
                    $stat('Hostel Rooms', $n('hostel_rooms'), 'Accommodation units', 'blue', 'building'),
                    $stat('Welfare Cases', $n('welfare_cases'), 'Support records', 'gold', 'alert'),
                    $stat('Sickbay Visits', $n('sickbay_visits'), 'Health visits', 'green', 'check'),
                ];
            case 'security':
                return [
                    $stat('Visitor Logs', $n('security_visitors'), 'Access records', 'navy', 'users'),
                    $stat('Vehicles', $n('vehicles'), 'Fleet register', 'blue', 'building'),
                    $stat('Trips', $n('transport_trips'), 'Journey records', 'green', 'calendar'),
                    $stat('Incidents', $n('security_incidents'), 'Security reports', 'gold', 'alert'),
                ];
            case 'academics':
                return [
                    $stat('Students', $n('students'), 'Enrolled records', 'navy', 'users'),
                    $stat('Courses', $n('courses'), 'Course catalogue', 'blue', 'book'),
                    $stat('Results', $n('exam_results'), 'Assessment records', 'green', 'check'),
                    $stat('Clinical Placements', $n('clinical_placements'), 'Placement records', 'gold', 'clipboard'),
                ];
            case 'administration':
                return [
                    $stat('Staff', $n('staff'), 'Personnel records', 'navy', 'badge'),
                    $stat('Students', $n('students'), 'Enrolled records', 'blue', 'users'),
                    $stat('Enquiries', $n('contact_submissions'), 'Contact submissions', 'green', 'mail'),
                    $stat('Visitors', $n('visitor_logs'), 'Reception records', 'gold', 'users'),
                ];
            case 'executive':
            case 'academic_leadership':
            case 'student':
            default:
                return null;
        }

        // Finance fallthrough when invoice data is unavailable.
        return [
            $stat('Invoices', $n('student_invoices'), 'Student invoices', 'navy', 'wallet'),
            $stat('Bursar Payments', $n('bursar_payments'), 'Verified payments', 'green', 'trending'),
            $stat('Expenditures', $n('expenditures'), 'Expense records', 'blue', 'wallet'),
            $stat('Budgets', $n('budgets'), 'Budget records', 'gold', 'clipboard'),
        ];
    }

    private function countTable(mysqli $conn, string $table): int
    {
        $table = preg_replace('/[^a-z0-9_]/i', '', $table);
        if ($table === '') return 0;
        return $this->count($conn, "SELECT COUNT(*) c FROM `$table`");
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


    /* --------------------------------------------------------------------- */
    /* Analytics (role-aware, real DB, date-filtered)                        */
    /* --------------------------------------------------------------------- */

    private function resolveRange(): array
    {
        $key = strtolower(trim((string) ($_GET["range"] ?? "30d")));
        $allowed = ["today","yesterday","7d","30d","90d","this_month","last_month","this_quarter","this_year","last_year","custom"];
        if (!in_array($key, $allowed, true)) $key = "30d";
        $now = new DateTimeImmutable("now");
        $end = $now->setTime(23,59,59);
        $start = $now->modify("-29 days")->setTime(0,0,0);
        $label = "Last 30 days";
        switch ($key) {
            case "today": $start = $now->setTime(0,0,0); $label="Today"; break;
            case "yesterday": $start=$now->modify("-1 day")->setTime(0,0,0); $end=$now->modify("-1 day")->setTime(23,59,59); $label="Yesterday"; break;
            case "7d": $start=$now->modify("-6 days")->setTime(0,0,0); $label="Last 7 days"; break;
            case "30d": $start=$now->modify("-29 days")->setTime(0,0,0); $label="Last 30 days"; break;
            case "90d": $start=$now->modify("-89 days")->setTime(0,0,0); $label="Last 90 days"; break;
            case "this_month": $start=$now->modify("first day of this month")->setTime(0,0,0); $label="This month"; break;
            case "last_month": $start=$now->modify("first day of last month")->setTime(0,0,0); $end=$now->modify("last day of last month")->setTime(23,59,59); $label="Last month"; break;
            case "this_quarter":
                $m=(int)$now->format("n"); $qStartMonth = $m - (($m-1)%3); $start=$now->setDate((int)$now->format("Y"), $qStartMonth, 1)->setTime(0,0,0); $label="This quarter"; break;
            case "this_year": $start=$now->setDate((int)$now->format("Y"),1,1)->setTime(0,0,0); $label="This year"; break;
            case "last_year": $y=(int)$now->format("Y")-1; $start=$now->setDate($y,1,1)->setTime(0,0,0); $end=$now->setDate($y,12,31)->setTime(23,59,59); $label="Last year"; break;
            case "custom":
                $from = DateTimeImmutable::createFromFormat("Y-m-d", (string)($_GET["from"] ?? ""));
                $to = DateTimeImmutable::createFromFormat("Y-m-d", (string)($_GET["to"] ?? ""));
                if ($from && $to) { $start=$from->setTime(0,0,0); $end=$to->setTime(23,59,59); if ($end < $start) { [$start,$end]=[$end,$start]; } $label="Custom range"; }
                break;
        }
        $days = max(1, (int)$start->diff($end)->format("%a") + 1);
        $prevEnd = $start->modify("-1 second");
        $prevStart = $prevEnd->modify("-".($days-1)." days")->setTime(0,0,0);
        $granularity = $days > 120 ? "month" : ($days > 31 ? "week" : "day");
        return [
            "key"=>$key,"label"=>$label,"granularity"=>$granularity,"days"=>$days,
            "start"=>$start->format("Y-m-d"),"end"=>$end->format("Y-m-d"),
            "startDt"=>$start->format("Y-m-d H:i:s"),"endDt"=>$end->format("Y-m-d H:i:s"),
            "prevStart"=>$prevStart->format("Y-m-d H:i:s"),"prevEnd"=>$prevEnd->format("Y-m-d H:i:s"),
            "prevStartDate"=>$prevStart->format("Y-m-d"),"prevEndDate"=>$prevEnd->format("Y-m-d"),
        ];
    }

    private function pctChange(float $current, float $previous): ?float
    {
        if (abs($previous) < 0.00001) return $current > 0 ? 100.0 : 0.0;
        return round((($current - $previous) / abs($previous)) * 100, 1);
    }

    private function kpi(string $label, $value, string $hint="", string $tone="navy", string $icon="chart", $change=null, string $format="number"): array
    {
        return ["label"=>$label,"value"=>$value,"hint"=>$hint,"tone"=>$tone,"icon"=>$icon,"change"=>$change,"format"=>$format];
    }

    private function chart(string $title, string $type, array $labels, array $series, array $extra=[]): array
    { return array_merge(["title"=>$title,"type"=>$type,"labels"=>$labels,"series"=>$series], $extra); }

    private function simpleSeries(string $name, array $values, string $color=""): array
    { $s=["name"=>$name,"values"=>array_map("floatval",$values)]; if($color) $s["color"]=$color; return $s; }

    private function periodExpr(string $col, string $granularity): string
    {
        if ($granularity === "month") return "DATE_FORMAT($col,'%Y-%m')";
        if ($granularity === "week") return "DATE_FORMAT($col,'%x-W%v')";
        return "DATE($col)";
    }

    private function rangeWhereDate(string $col, array $range, string $startKey="start", string $endKey="end"): string
    {
        $s = $this->esc($range[$startKey]); $e = $this->esc($range[$endKey]);
        return "DATE($col) BETWEEN '$s' AND '$e'";
    }

    private function esc(string $v): string
    {
        $system = getSystemConnection();
        if ($system instanceof mysqli) return $system->real_escape_string($v);
        return addslashes($v);
    }

    private function countBetween(mysqli $db, string $table, string $dateCol, array $range, string $extra="1=1"): int
    {
        $table = preg_replace('/[^a-z0-9_]/i','',$table);
        $dateCol = preg_replace('/[^a-z0-9_]/i','',$dateCol);
        if ($table===''||$dateCol==='') return 0;
        $where = $this->rangeWhereDate($dateCol,$range) . " AND ($extra)";
        return $this->count($db, "SELECT COUNT(*) c FROM `$table` WHERE $where");
    }

    private function sumBetween(mysqli $db, string $table, string $valCol, string $dateCol, array $range, string $extra="1=1"): float
    {
        $table = preg_replace('/[^a-z0-9_]/i','',$table); $valCol=preg_replace('/[^a-z0-9_]/i','',$valCol); $dateCol=preg_replace('/[^a-z0-9_]/i','',$dateCol);
        if ($table===''||$valCol===''||$dateCol==='') return 0.0;
        $where = $this->rangeWhereDate($dateCol,$range) . " AND ($extra)";
        $row = $this->safeFirstRow($db, "SELECT COALESCE(SUM(`$valCol`),0) total FROM `$table` WHERE $where");
        return (float)($row['total'] ?? 0);
    }


    private function buildAnalytics(string $roleRaw, bool $isStudent, array $workspace, array $range): array
    {
        $domain = (string)($workspace["domainKey"] ?? "general");
        $system = getSystemConnection();
        $website = getWebsiteConnection();
        $analytics = [
            "range" => ["key"=>$range["key"],"label"=>$range["label"],"start"=>$range["start"],"end"=>$range["end"],"granularity"=>$range["granularity"],"days"=>$range["days"]],
            "kpis" => [], "mainChart" => ["title"=>"Activity trend","type"=>"area","labels"=>[],"series"=>[]],
            "charts" => [], "breakdown" => ["title"=>"Breakdown","columns"=>[],"rows"=>[]],
            "highlights" => [], "notes" => [],
        ];
        if (!$system instanceof mysqli) { $analytics["notes"][] = "Database connection unavailable; showing no live analytics."; return $analytics; }
        try {
            switch ($domain) {
                case "finance": $analytics = $this->analyticsFinance($system, $range, $analytics, $roleRaw); break;
                case "registry": $analytics = $this->analyticsRegistry($system, $range, $analytics); break;
                case "hr": $analytics = $this->analyticsHr($system, $range, $analytics); break;
                case "academics":
                case "academic_leadership": $analytics = $this->analyticsAcademics($system, $range, $analytics); break;
                case "ict": $analytics = $this->analyticsIct($system, $range, $analytics); break;
                case "library": $analytics = $this->analyticsLibrary($system, $range, $analytics); break;
                case "stores": $analytics = $this->analyticsStores($system, $range, $analytics); break;
                case "welfare": $analytics = $this->analyticsWelfare($system, $range, $analytics); break;
                case "security": $analytics = $this->analyticsSecurity($system, $range, $analytics); break;
                case "administration": $analytics = $this->analyticsAdministration($system, $range, $analytics, $website); break;
                case "executive": $analytics = $this->analyticsExecutive($system, $range, $analytics, $website); break;
                case "student": $analytics = $this->analyticsStudent($system, $range, $analytics); break;
                default: $analytics = $this->analyticsGeneral($system, $range, $analytics, $roleRaw, $website); break;
            }
        } catch (Throwable $e) {
            error_log("[Dashboard analytics] " . $e->getMessage());
            $analytics["notes"][] = "Some analytics could not be calculated from available data sources.";
        }
        return $analytics;
    }

    private function analyticsFinance(mysqli $db, array $range, array $a, string $roleRaw): array
    {
        $expr = $this->periodExpr("payment_date", $range["granularity"]);
        $payWhere = $this->rangeWhereDate("payment_date", $range) . " AND status='Completed'";
        $payPrev = "DATE(payment_date) BETWEEN '{$this->esc($range['prevStartDate'])}' AND '{$this->esc($range['prevEndDate'])}' AND status='Completed'";
        $collected = (float)($this->safeFirstRow($db, "SELECT COALESCE(SUM(amount_received),0) t FROM payments WHERE $payWhere")["t"] ?? 0);
        $prevCollected = (float)($this->safeFirstRow($db, "SELECT COALESCE(SUM(amount_received),0) t FROM payments WHERE $payPrev")["t"] ?? 0);
        $paymentsCount = $this->count($db, "SELECT COUNT(*) c FROM payments WHERE $payWhere");
        $invIssued = $this->count($db, "SELECT COUNT(*) c FROM student_invoices WHERE ".$this->rangeWhereDate("issue_date",$range));
        $billed = (float)($this->safeFirstRow($db, "SELECT COALESCE(SUM(net_amount),0) t FROM student_invoices WHERE ".$this->rangeWhereDate("issue_date",$range))["t"] ?? 0);
        $outstanding = (float)($this->safeFirstRow($db, "SELECT COALESCE(SUM(balance),0) t FROM student_invoices WHERE balance > 0")["t"] ?? 0);
        $pending = $this->count($db, "SELECT COUNT(*) c FROM payments WHERE status='Pending'");
        $expenseWhere = $this->rangeWhereDate("expense_date",$range) . " AND status IN ('approved','paid')";
        $expensePrev = "DATE(expense_date) BETWEEN '{$this->esc($range['prevStartDate'])}' AND '{$this->esc($range['prevEndDate'])}' AND status IN ('approved','paid')";
        $expenses = (float)($this->safeFirstRow($db, "SELECT COALESCE(SUM(amount),0) t FROM expenses WHERE $expenseWhere")["t"] ?? 0);
        $prevExpenses = (float)($this->safeFirstRow($db, "SELECT COALESCE(SUM(amount),0) t FROM expenses WHERE $expensePrev")["t"] ?? 0);
        $trend = $this->safeRows($db, "SELECT $expr label, COALESCE(SUM(amount_received),0) value FROM payments WHERE $payWhere GROUP BY $expr ORDER BY label ASC LIMIT 60");
        $expTrend = $this->safeRows($db, "SELECT $expr label, COALESCE(SUM(amount),0) value FROM expenses WHERE $expenseWhere GROUP BY $expr ORDER BY label ASC LIMIT 60");
        $labels = array_values(array_unique(array_merge(array_column($trend,"label"), array_column($expTrend,"label")))); sort($labels);
        $revMap=[]; foreach($trend as $r){$revMap[$r["label"]]=(float)$r["value"];} $expMap=[]; foreach($expTrend as $r){$expMap[$r["label"]]=(float)$r["value"];}
        $revSeries=[]; $expSeries=[]; foreach($labels as $l){$revSeries[]=$revMap[$l]??0; $expSeries[]=$expMap[$l]??0;}
        $methods = $this->safeRows($db, "SELECT COALESCE(NULLIF(payment_method,''),'Unspecified') label, COALESCE(SUM(amount_received),0) value FROM payments WHERE $payWhere GROUP BY label ORDER BY value DESC LIMIT 8");
        $feeTypes = $this->safeRows($db, "SELECT COALESCE(NULLIF(fee_type,''),'Unspecified') label, COALESCE(SUM(net_amount),0) value FROM student_invoices WHERE ".$this->rangeWhereDate("issue_date",$range)." GROUP BY label ORDER BY value DESC LIMIT 8");
        $invStatus = $this->safeRows($db, "SELECT COALESCE(NULLIF(status,''),'Unknown') label, COUNT(*) value FROM student_invoices GROUP BY label ORDER BY value DESC");
        $a["kpis"] = [
            $this->kpi("Collected (period)", $collected, "Completed payments", "green","trending",$this->pctChange($collected,$prevCollected),"currency"),
            $this->kpi("Outstanding balance", $outstanding, "All unpaid invoices", "red","alert",null,"currency"),
            $this->kpi("Billed (period)", $billed, $invIssued." invoices issued", "navy","wallet",null,"currency"),
            $this->kpi("Payments (period)", $paymentsCount, "Completed transactions", "blue","clipboard",null,"number"),
            $this->kpi("Expenses (period)", $expenses, "Approved/paid expenses", "gold","wallet",$this->pctChange($expenses,$prevExpenses),"currency"),
            $this->kpi("Pending payments", $pending, "Awaiting confirmation", "gold","alert",null,"number"),
        ];
        $a["mainChart"] = $this->chart("Revenue vs Expenses", "area", $labels, [$this->simpleSeries("Revenue",$revSeries,"#2f6b4f"), $this->simpleSeries("Expenses",$expSeries,"#b45353")]);
        $a["charts"] = [
            $this->chart("Collections trend", "line", array_column($trend,"label"), [$this->simpleSeries("Collections", array_column($trend,"value"),"#2f6b4f")]),
            $this->chart("Payment methods", "donut", array_column($methods,"label"), [$this->simpleSeries("Amount", array_column($methods,"value"))]),
            $this->chart("Revenue by fee type", "bar", array_column($feeTypes,"label"), [$this->simpleSeries("Billed", array_column($feeTypes,"value"),"#315f7d")]),
            $this->chart("Invoice status", "pie", array_column($invStatus,"label"), [$this->simpleSeries("Invoices", array_column($invStatus,"value"))]),
        ];
        $top = $this->safeRows($db, "SELECT COALESCE(s.full_name, CONCAT('Student #',si.student_id)) name, COALESCE(SUM(si.balance),0) balance, COALESCE(SUM(si.net_amount),0) billed FROM student_invoices si LEFT JOIN students s ON s.id=si.student_id WHERE si.balance>0 GROUP BY si.student_id, name ORDER BY balance DESC LIMIT 8");
        $a["breakdown"] = ["title"=>"Top outstanding balances","columns"=>[["key"=>"name","label"=>"Student"],["key"=>"billed","label"=>"Billed (UGX)"],["key"=>"balance","label"=>"Balance (UGX)"]], "rows"=>$top];
        $a["highlights"] = ["Collection rate: ".($billed>0?round(($collected/max($billed,1))*100,1):0)."% of billed amount in period.", "Net position (period): UGX ".number_format($collected-$expenses)."."];
        return $a;
    }

    private function analyticsRegistry(mysqli $db, array $range, array $a): array
    {
        $expr = $this->periodExpr("created_at", $range["granularity"]);
        $newStudents = $this->countBetween($db,"students","created_at",$range,"status NOT IN ('Archived','Inactive','Deleted')");
        $prevNew = $this->count($db, "SELECT COUNT(*) c FROM students WHERE DATE(created_at) BETWEEN '{$this->esc($range['prevStartDate'])}' AND '{$this->esc($range['prevEndDate'])}' AND status NOT IN ('Archived','Inactive','Deleted')");
        $active = $this->count($db, "SELECT COUNT(*) c FROM students WHERE status NOT IN ('Archived','Inactive','Deleted')");
        $apps = $this->countBetween($db,"student_applications","created_at",$range,"1=1");
        $pending = $this->count($db, "SELECT COUNT(*) c FROM student_applications WHERE LOWER(COALESCE(status,'')) IN ('pending','submitted','new','under review','in review')");
        $approved = $this->count($db, "SELECT COUNT(*) c FROM student_applications WHERE LOWER(COALESCE(status,'')) IN ('approved','admitted','accepted')");
        $trend = $this->safeRows($db, "SELECT $expr label, COUNT(*) value FROM students WHERE ".$this->rangeWhereDate("created_at",$range)." GROUP BY $expr ORDER BY label ASC LIMIT 60");
        $byProgram = $this->safeRows($db, "SELECT COALESCE(NULLIF(program,''),'Unassigned') label, COUNT(*) value FROM students WHERE status NOT IN ('Archived','Inactive','Deleted') GROUP BY label ORDER BY value DESC LIMIT 10");
        $byStatus = $this->safeRows($db, "SELECT COALESCE(NULLIF(status,''),'Unknown') label, COUNT(*) value FROM students GROUP BY label ORDER BY value DESC LIMIT 10");
        $byGender = $this->safeRows($db, "SELECT COALESCE(NULLIF(gender,''),'Unspecified') label, COUNT(*) value FROM students WHERE status NOT IN ('Archived','Inactive','Deleted') GROUP BY label ORDER BY value DESC");
        $a["kpis"] = [
            $this->kpi("Active students", $active, "Current enrolment", "navy","users",null,"number"),
            $this->kpi("New students (period)", $newStudents, "Registered in range", "green","users",$this->pctChange($newStudents,$prevNew),"number"),
            $this->kpi("Applications (period)", $apps, "Received in range", "blue","clipboard",null,"number"),
            $this->kpi("Pending applications", $pending, "Awaiting review", "gold","alert",null,"number"),
            $this->kpi("Approved applications", $approved, "Admitted/accepted", "green","check",null,"number"),
        ];
        $a["mainChart"] = $this->chart("Student registrations trend","area", array_column($trend,"label"), [$this->simpleSeries("New students", array_column($trend,"value"),"#315f7d")]);
        $a["charts"] = [
            $this->chart("Enrolment by programme","bar", array_column($byProgram,"label"), [$this->simpleSeries("Students", array_column($byProgram,"value"),"#315f7d")], ["horizontal"=>true]),
            $this->chart("Students by status","donut", array_column($byStatus,"label"), [$this->simpleSeries("Students", array_column($byStatus,"value"))]),
            $this->chart("Gender distribution","pie", array_column($byGender,"label"), [$this->simpleSeries("Students", array_column($byGender,"value"))]),
        ];
        $a["breakdown"] = ["title"=>"Programme breakdown","columns"=>[["key"=>"label","label"=>"Programme"],["key"=>"value","label"=>"Students"]], "rows"=>$byProgram];
        return $a;
    }

    private function analyticsHr(mysqli $db, array $range, array $a): array
    {
        $active = $this->count($db, "SELECT COUNT(*) c FROM staff WHERE status='Active' OR is_active=1");
        $newStaff = $this->countBetween($db,'staff','created_at',$range,'1=1');
        $leavePending = $this->count($db, "SELECT COUNT(*) c FROM leave_requests WHERE status='pending'");
        $leaveApproved = $this->count($db, "SELECT COUNT(*) c FROM leave_requests WHERE status='approved'");
        $attRows = $this->safeRows($db, "SELECT status, COUNT(*) value FROM staff_attendance WHERE ".$this->rangeWhereDate('date',$range)." GROUP BY status ORDER BY value DESC");
        $present = 0; $totalAtt=0; foreach($attRows as $r){ $totalAtt += (int)$r['value']; $st=strtolower((string)$r['status']); if ($st==='present' || $st==='late') $present += (int)$r['value']; }
        $rate = $totalAtt>0 ? round(($present/$totalAtt)*100,1) : 0;
        $byDept = $this->safeRows($db, "SELECT COALESCE(NULLIF(department,''),'Unassigned') label, COUNT(*) value FROM staff WHERE status='Active' OR is_active=1 GROUP BY label ORDER BY value DESC LIMIT 10");
        $leaveByStatus = $this->safeRows($db, "SELECT COALESCE(NULLIF(status,''),'Unknown') label, COUNT(*) value FROM leave_requests GROUP BY label ORDER BY value DESC");
        $a['kpis'] = [
            $this->kpi('Active staff', $active, 'Current workforce','navy','badge',null,'number'),
            $this->kpi('New staff (period)', $newStaff, 'Added in range','blue','badge',null,'number'),
            $this->kpi('Attendance rate', $rate, 'Present+Late in range','green','check',null,'percent'),
            $this->kpi('Pending leave', $leavePending, 'Requests awaiting action','gold','calendar',null,'number'),
            $this->kpi('Approved leave', $leaveApproved, 'Approved requests','green','check',null,'number'),
        ];
        $a['mainChart'] = $this->chart('Staff by department','bar', array_column($byDept,'label'), [$this->simpleSeries('Staff', array_column($byDept,'value'),'#315f7d')], ['horizontal'=>true]);
        $a['charts'] = [
            $this->chart('Attendance status (period)','donut', array_column($attRows,'label'), [$this->simpleSeries('Records', array_column($attRows,'value'))]),
            $this->chart('Leave requests by status','pie', array_column($leaveByStatus,'label'), [$this->simpleSeries('Requests', array_column($leaveByStatus,'value'))]),
        ];
        $a['breakdown'] = ['title'=>'Department headcount','columns'=>[['key'=>'label','label'=>'Department'],['key'=>'value','label'=>'Staff']], 'rows'=>$byDept];
        return $a;
    }

    private function analyticsAcademics(mysqli $db, array $range, array $a): array
    {
        $students = $this->count($db, "SELECT COUNT(*) c FROM students WHERE status NOT IN ('Archived','Inactive','Deleted')");
        $courses = $this->count($db, "SELECT COUNT(*) c FROM courses");
        $programs = $this->count($db, "SELECT COUNT(*) c FROM academic_programs");
        $results = $this->countBetween($db,'exam_results','created_at',$range,'1=1');
        $byProgram = $this->safeRows($db, "SELECT COALESCE(NULLIF(program,''),'Unassigned') label, COUNT(*) value FROM students WHERE status NOT IN ('Archived','Inactive','Deleted') GROUP BY label ORDER BY value DESC LIMIT 10");
        $byCourse = $this->safeRows($db, "SELECT COALESCE(NULLIF(course_code,''),'N/A') label, COUNT(*) value FROM exam_results WHERE ".$this->rangeWhereDate('created_at',$range)." GROUP BY label ORDER BY value DESC LIMIT 10");
        $pass = $this->safeRows($db, "SELECT CASE WHEN UPPER(COALESCE(grade,'')) IN ('A','B','C','D','PASS') OR COALESCE(score,0) >= 50 THEN 'Pass' ELSE 'Fail' END label, COUNT(*) value FROM exam_results WHERE ".$this->rangeWhereDate('created_at',$range)." GROUP BY label");
        $a['kpis'] = [
            $this->kpi('Active students', $students, 'Enrolled','navy','users',null,'number'),
            $this->kpi('Courses', $courses, 'Catalogue entries','blue','book',null,'number'),
            $this->kpi('Programmes', $programs, 'Active programmes','green','book',null,'number'),
            $this->kpi('Results (period)', $results, 'Recorded in range','gold','clipboard',null,'number'),
        ];
        $a['mainChart'] = $this->chart('Students by programme','bar', array_column($byProgram,'label'), [$this->simpleSeries('Students', array_column($byProgram,'value'),'#315f7d')]);
        $a['charts'] = [
            $this->chart('Results by course (period)','bar', array_column($byCourse,'label'), [$this->simpleSeries('Results', array_column($byCourse,'value'),'#55745c')]),
            $this->chart('Pass / fail (period)','donut', array_column($pass,'label'), [$this->simpleSeries('Results', array_column($pass,'value'))]),
        ];
        $a['breakdown'] = ['title'=>'Programme enrolment','columns'=>[['key'=>'label','label'=>'Programme'],['key'=>'value','label'=>'Students']], 'rows'=>$byProgram];
        return $a;
    }

    private function analyticsIct(mysqli $db, array $range, array $a): array
    {
        $assets = $this->count($db, "SELECT COUNT(*) c FROM ict_assets");
        $tickets = $this->count($db, "SELECT COUNT(*) c FROM ict_support_tickets");
        $open = $this->count($db, "SELECT COUNT(*) c FROM ict_support_tickets WHERE LOWER(COALESCE(status,'')) NOT IN ('resolved','closed')");
        $alerts = $this->count($db, "SELECT COUNT(*) c FROM ict_system_alerts");
        $byStatus = $this->safeRows($db, "SELECT COALESCE(NULLIF(status,''),'Unknown') label, COUNT(*) value FROM ict_support_tickets GROUP BY label ORDER BY value DESC");
        $byAsset = $this->safeRows($db, "SELECT COALESCE(NULLIF(status,''),'Unknown') label, COUNT(*) value FROM ict_assets GROUP BY label ORDER BY value DESC");
        $a['kpis'] = [
            $this->kpi('ICT assets', $assets, 'Registered assets','navy','monitor',null,'number'),
            $this->kpi('Support tickets', $tickets, 'Total tickets','blue','clipboard',null,'number'),
            $this->kpi('Open tickets', $open, 'Needs attention','gold','alert',null,'number'),
            $this->kpi('System alerts', $alerts, 'Recorded alerts','red','alert',null,'number'),
        ];
        $a['mainChart'] = $this->chart('Tickets by status','donut', array_column($byStatus,'label'), [$this->simpleSeries('Tickets', array_column($byStatus,'value'))]);
        $a['charts'] = [ $this->chart('Assets by status','bar', array_column($byAsset,'label'), [$this->simpleSeries('Assets', array_column($byAsset,'value'),'#315f7d')]) ];
        $a['breakdown'] = ['title'=>'Ticket status','columns'=>[['key'=>'label','label'=>'Status'],['key'=>'value','label'=>'Tickets']], 'rows'=>$byStatus];
        return $a;
    }

    private function analyticsLibrary(mysqli $db, array $range, array $a): array
    {
        $books = $this->count($db, "SELECT COUNT(*) c FROM library_books");
        $members = $this->count($db, "SELECT COUNT(*) c FROM library_members");
        $borrowed = $this->count($db, "SELECT COUNT(*) c FROM library_borrowing WHERE LOWER(COALESCE(status,'')) IN ('borrowed','issued','overdue')");
        $fines = $this->count($db, "SELECT COUNT(*) c FROM library_fines");
        $byCat = $this->safeRows($db, "SELECT COALESCE(NULLIF(category,''),'Uncategorized') label, COUNT(*) value FROM library_books GROUP BY label ORDER BY value DESC LIMIT 10");
        $a['kpis'] = [
            $this->kpi('Books', $books, 'Catalogue titles','navy','book',null,'number'),
            $this->kpi('Members', $members, 'Registered members','blue','users',null,'number'),
            $this->kpi('Active loans', $borrowed, 'Borrowed/overdue','gold','clipboard',null,'number'),
            $this->kpi('Fines', $fines, 'Fine records','red','wallet',null,'number'),
        ];
        $a['mainChart'] = $this->chart('Books by category','bar', array_column($byCat,'label'), [$this->simpleSeries('Books', array_column($byCat,'value'),'#55745c')], ['horizontal'=>true]);
        $a['charts'] = [];
        $a['breakdown'] = ['title'=>'Category breakdown','columns'=>[['key'=>'label','label'=>'Category'],['key'=>'value','label'=>'Books']], 'rows'=>$byCat];
        return $a;
    }

    private function analyticsStores(mysqli $db, array $range, array $a): array
    {
        $items = $this->count($db, "SELECT COUNT(*) c FROM inventory_items");
        $requests = $this->count($db, "SELECT COUNT(*) c FROM store_requests");
        $suppliers = $this->count($db, "SELECT COUNT(*) c FROM suppliers");
        $assets = $this->count($db, "SELECT COUNT(*) c FROM assets");
        $byStatus = $this->safeRows($db, "SELECT COALESCE(NULLIF(status,''),'Unknown') label, COUNT(*) value FROM store_requests GROUP BY label ORDER BY value DESC");
        $byCat = $this->safeRows($db, "SELECT COALESCE(NULLIF(category,''),'Uncategorized') label, COUNT(*) value FROM inventory_items GROUP BY label ORDER BY value DESC LIMIT 10");
        $a['kpis'] = [
            $this->kpi('Inventory items', $items, 'Stock records','navy','building',null,'number'),
            $this->kpi('Store requests', $requests, 'Requisitions','blue','clipboard',null,'number'),
            $this->kpi('Suppliers', $suppliers, 'Registered vendors','green','handshake',null,'number'),
            $this->kpi('Assets', $assets, 'Asset register','gold','monitor',null,'number'),
        ];
        $a['mainChart'] = $this->chart('Inventory by category','bar', array_column($byCat,'label'), [$this->simpleSeries('Items', array_column($byCat,'value'),'#315f7d')]);
        $a['charts'] = [ $this->chart('Requests by status','donut', array_column($byStatus,'label'), [$this->simpleSeries('Requests', array_column($byStatus,'value'))]) ];
        $a['breakdown'] = ['title'=>'Inventory categories','columns'=>[['key'=>'label','label'=>'Category'],['key'=>'value','label'=>'Items']], 'rows'=>$byCat];
        return $a;
    }

    private function analyticsWelfare(mysqli $db, array $range, array $a): array
    {
        $students = $this->count($db, "SELECT COUNT(*) c FROM students WHERE status NOT IN ('Archived','Inactive','Deleted')");
        $rooms = $this->count($db, "SELECT COUNT(*) c FROM hostel_rooms");
        $cases = $this->count($db, "SELECT COUNT(*) c FROM welfare_cases");
        $visits = $this->count($db, "SELECT COUNT(*) c FROM sickbay_visits");
        $caseStatus = $this->safeRows($db, "SELECT COALESCE(NULLIF(status,''),'Unknown') label, COUNT(*) value FROM welfare_cases GROUP BY label ORDER BY value DESC");
        $a['kpis'] = [
            $this->kpi('Students', $students, 'Enrolled','navy','users',null,'number'),
            $this->kpi('Hostel rooms', $rooms, 'Accommodation units','blue','building',null,'number'),
            $this->kpi('Welfare cases', $cases, 'Recorded cases','gold','alert',null,'number'),
            $this->kpi('Sickbay visits', $visits, 'Health visits','green','check',null,'number'),
        ];
        $a['mainChart'] = $this->chart('Welfare cases by status','donut', array_column($caseStatus,'label'), [$this->simpleSeries('Cases', array_column($caseStatus,'value'))]);
        $a['charts'] = [];
        $a['breakdown'] = ['title'=>'Case status','columns'=>[['key'=>'label','label'=>'Status'],['key'=>'value','label'=>'Cases']], 'rows'=>$caseStatus];
        return $a;
    }

    private function analyticsSecurity(mysqli $db, array $range, array $a): array
    {
        $visitors = $this->count($db, "SELECT COUNT(*) c FROM security_visitors");
        $vehicles = $this->count($db, "SELECT COUNT(*) c FROM vehicles");
        $trips = $this->count($db, "SELECT COUNT(*) c FROM transport_trips");
        $incidents = $this->count($db, "SELECT COUNT(*) c FROM security_incidents");
        $a['kpis'] = [
            $this->kpi('Visitor logs', $visitors, 'Access records','navy','users',null,'number'),
            $this->kpi('Vehicles', $vehicles, 'Fleet register','blue','building',null,'number'),
            $this->kpi('Trips', $trips, 'Journey records','green','calendar',null,'number'),
            $this->kpi('Incidents', $incidents, 'Security reports','red','alert',null,'number'),
        ];
        $a['mainChart'] = $this->chart('Security operations','bar', ['Visitors','Vehicles','Trips','Incidents'], [$this->simpleSeries('Count', [$visitors,$vehicles,$trips,$incidents],'#315f7d')]);
        $a['charts'] = [];
        $a['breakdown'] = ['title'=>'Operations summary','columns'=>[['key'=>'label','label'=>'Metric'],['key'=>'value','label'=>'Count']], 'rows'=>[
            ['label'=>'Visitors','value'=>$visitors],['label'=>'Vehicles','value'=>$vehicles],['label'=>'Trips','value'=>$trips],['label'=>'Incidents','value'=>$incidents]
        ]];
        return $a;
    }

    private function analyticsAdministration(mysqli $db, array $range, array $a, $website): array
    {
        $staff = $this->count($db, "SELECT COUNT(*) c FROM staff WHERE status='Active' OR is_active=1");
        $students = $this->count($db, "SELECT COUNT(*) c FROM students WHERE status NOT IN ('Archived','Inactive','Deleted')");
        $enquiries = 0; if ($website instanceof mysqli) { $enquiries = $this->count($website, "SELECT COUNT(*) c FROM contact_submissions"); }
        $visitors = $this->count($db, "SELECT COUNT(*) c FROM visitor_logs");
        $a['kpis'] = [
            $this->kpi('Staff', $staff, 'Active personnel','navy','badge',null,'number'),
            $this->kpi('Students', $students, 'Enrolled students','blue','users',null,'number'),
            $this->kpi('Enquiries', $enquiries, 'Contact submissions','green','mail',null,'number'),
            $this->kpi('Visitors', $visitors, 'Reception records','gold','users',null,'number'),
        ];
        $a['mainChart'] = $this->chart('Administrative overview','bar', ['Staff','Students','Enquiries','Visitors'], [$this->simpleSeries('Count', [$staff,$students,$enquiries,$visitors],'#315f7d')]);
        $a['charts'] = [];
        $a['breakdown'] = ['title'=>'Summary','columns'=>[['key'=>'label','label'=>'Metric'],['key'=>'value','label'=>'Count']], 'rows'=>[
            ['label'=>'Staff','value'=>$staff],['label'=>'Students','value'=>$students],['label'=>'Enquiries','value'=>$enquiries],['label'=>'Visitors','value'=>$visitors]
        ]];
        return $a;
    }

    private function analyticsExecutive(mysqli $db, array $range, array $a, $website): array
    {
        $a = $this->analyticsFinance($db, $range, $a, 'director general');
        $students = $this->count($db, "SELECT COUNT(*) c FROM students WHERE status NOT IN ('Archived','Inactive','Deleted')");
        $staff = $this->count($db, "SELECT COUNT(*) c FROM staff WHERE status='Active' OR is_active=1");
        $pendingApps = $this->count($db, "SELECT COUNT(*) c FROM student_applications WHERE LOWER(COALESCE(status,'')) IN ('pending','submitted','new','under review','in review')");
        array_unshift($a['kpis'],
            $this->kpi('Active students', $students, 'Institution-wide','navy','users',null,'number'),
            $this->kpi('Active staff', $staff, 'Workforce','blue','badge',null,'number'),
            $this->kpi('Pending applications', $pendingApps, 'Admissions pipeline','gold','clipboard',null,'number')
        );
        $a['kpis'] = array_slice($a['kpis'], 0, 8);
        $a['highlights'][] = 'Executive view combines financial and institutional indicators.';
        return $a;
    }

    private function analyticsStudent(mysqli $db, array $range, array $a): array
    {
        $id = (int) ($_SESSION['user_id'] ?? 0);
        $invoices = 0; $balance=0.0; $paid=0.0; $billed=0.0;
        if ($id > 0) {
            $row = $this->safeFirstRow($db, "SELECT COUNT(*) invoices, COALESCE(SUM(net_amount),0) billed, COALESCE(SUM(amount_paid),0) paid, COALESCE(SUM(balance),0) balance FROM student_invoices WHERE student_id = $id");
            if ($row) { $invoices=(int)$row['invoices']; $billed=(float)$row['billed']; $paid=(float)$row['paid']; $balance=(float)$row['balance']; }
        }
        $a['kpis'] = [
            $this->kpi('My invoices', $invoices, 'All time','navy','wallet',null,'number'),
            $this->kpi('Total billed', $billed, 'All time','blue','wallet',null,'currency'),
            $this->kpi('Total paid', $paid, 'All time','green','trending',null,'currency'),
            $this->kpi('Balance due', $balance, 'Outstanding','red','alert',null,'currency'),
        ];
        $a['mainChart'] = $this->chart('My fees summary','bar', ['Billed','Paid','Balance'], [$this->simpleSeries('UGX', [$billed,$paid,$balance],'#315f7d')]);
        $a['charts'] = [];
        $a['breakdown'] = ['title'=>'Fee summary','columns'=>[['key'=>'label','label'=>'Item'],['key'=>'value','label'=>'Amount (UGX)']], 'rows'=>[
            ['label'=>'Billed','value'=>$billed],['label'=>'Paid','value'=>$paid],['label'=>'Balance','value'=>$balance]
        ]];
        $a['highlights'] = [$balance > 0 ? 'You have an outstanding balance. Please review your fee statement.' : 'Your account has no outstanding balance.'];
        return $a;
    }

    private function analyticsGeneral(mysqli $db, array $range, array $a, string $roleRaw, $website): array
    {
        $students = $this->count($db, "SELECT COUNT(*) c FROM students WHERE status NOT IN ('Archived','Inactive','Deleted')");
        $newStudents = $this->countBetween($db,'students','created_at',$range,"status NOT IN ('Archived','Inactive','Deleted')");
        $staff = $this->count($db, "SELECT COUNT(*) c FROM staff WHERE status='Active' OR is_active=1");
        $apps = $this->countBetween($db,'student_applications','created_at',$range,'1=1');
        $programs = $this->count($db, "SELECT COUNT(*) c FROM academic_programs");
        $trend = $this->safeRows($db, "SELECT ".$this->periodExpr('created_at',$range['granularity'])." label, COUNT(*) value FROM students WHERE ".$this->rangeWhereDate('created_at',$range)." GROUP BY label ORDER BY label ASC LIMIT 60");
        $byProgram = $this->safeRows($db, "SELECT COALESCE(NULLIF(program,''),'Unassigned') label, COUNT(*) value FROM students WHERE status NOT IN ('Archived','Inactive','Deleted') GROUP BY label ORDER BY value DESC LIMIT 10");
        $byStatus = $this->safeRows($db, "SELECT COALESCE(NULLIF(status,''),'Unknown') label, COUNT(*) value FROM students GROUP BY label ORDER BY value DESC LIMIT 10");
        $a['kpis'] = [
            $this->kpi('Active students', $students, 'Current enrolment','navy','users',null,'number'),
            $this->kpi('New students (period)', $newStudents, 'Registered in range','green','users',null,'number'),
            $this->kpi('Active staff', $staff, 'Workforce','blue','badge',null,'number'),
            $this->kpi('Applications (period)', $apps, 'Received in range','gold','clipboard',null,'number'),
            $this->kpi('Programmes', $programs, 'Active programmes','green','book',null,'number'),
        ];
        $a['mainChart'] = $this->chart('Student registrations trend','area', array_column($trend,'label'), [$this->simpleSeries('New students', array_column($trend,'value'),'#315f7d')]);
        $a['charts'] = [
            $this->chart('Students by programme','bar', array_column($byProgram,'label'), [$this->simpleSeries('Students', array_column($byProgram,'value'),'#315f7d')], ['horizontal'=>true]),
            $this->chart('Student status distribution','donut', array_column($byStatus,'label'), [$this->simpleSeries('Students', array_column($byStatus,'value'))]),
        ];
        $a['breakdown'] = ['title'=>'Programme breakdown','columns'=>[['key'=>'label','label'=>'Programme'],['key'=>'value','label'=>'Students']], 'rows'=>$byProgram];
        if ($this->canSeeFinance($roleRaw)) {
            $col = (float)($this->safeFirstRow($db, "SELECT COALESCE(SUM(amount_received),0) t FROM payments WHERE status='Completed' AND ".$this->rangeWhereDate('payment_date',$range))['t'] ?? 0);
            $a['kpis'][] = $this->kpi('Collections (period)', $col, 'Completed payments','green','trending',null,'currency');
        }
        return $a;
    }
    private function moduleData(string $key, string $title, bool $isStudent): ?array
    {
        $k = $key . ' ' . $this->slug($title);
        $system = getSystemConnection();
        $role = (string) ($_SESSION['role'] ?? '');

        if ($this->contains($k, ['student-management', 'student-records', 'student-directory', 'student-search', 'student-lookup', 'all-students', 'admitted-students', 'active-students'])) {
            if ($isStudent || !$system instanceof mysqli) return $this->studentSelf($system);
            $rows = $this->safeRows($system,
                "SELECT full_name, index_number, program, status FROM students WHERE status NOT IN ('Deleted') ORDER BY id DESC LIMIT 40",
                ["SELECT full_name, index_number, program, status FROM students ORDER BY id DESC LIMIT 40"]);
            return ['kind'=>'table','columns'=>[['key'=>'full_name','label'=>'Student'],['key'=>'index_number','label'=>'Index No.'],['key'=>'program','label'=>'Programme'],['key'=>'status','label'=>'Status']],'rows'=>$rows,'summary'=>[],'note'=>'Latest student records (read-only preview). Use "Open full module" for full actions.'];
        }

        if ($this->contains($k, ['admission', 'applicant', 'application'])) {
            if ($isStudent || !$system instanceof mysqli) return null;
            $rows = $this->safeRows($system,
                "SELECT full_name, program_applied AS program, phone, status, created_at AS date FROM student_applications ORDER BY id DESC LIMIT 40",
                ["SELECT name AS full_name, course AS program, phone, status, created_at AS date FROM applications ORDER BY id DESC LIMIT 40"]);
            if (!$rows) return ['kind'=>'info','columns'=>[],'rows'=>[],'summary'=>[],'note'=>'Open the full module to manage applications and admissions.'];
            return ['kind'=>'table','columns'=>[['key'=>'full_name','label'=>'Applicant'],['key'=>'program','label'=>'Programme'],['key'=>'phone','label'=>'Phone'],['key'=>'status','label'=>'Status'],['key'=>'date','label'=>'Date']],'rows'=>$rows,'summary'=>[],'note'=>'Recent applications (read-only preview).'];
        }

        if ($this->contains($k, ['staff-directory', 'staff-overview', 'staff-lookup', 'staff-management', 'staff-list', 'all-staff', 'employee', 'leave', 'hr'])) {
            if ($isStudent || !$system instanceof mysqli) return null;
            $rows = $this->safeRows($system,
                "SELECT s.full_name, COALESCE(sr.role_name, s.position) AS role_name, s.department, s.status FROM staff s LEFT JOIN staff_roles sr ON s.role_id = sr.id ORDER BY s.full_name ASC LIMIT 60",
                ["SELECT full_name, position AS role_name, department, status FROM staff ORDER BY full_name ASC LIMIT 60"]);
            return ['kind'=>'table','columns'=>[['key'=>'full_name','label'=>'Staff'],['key'=>'role_name','label'=>'Role'],['key'=>'department','label'=>'Department'],['key'=>'status','label'=>'Status']],'rows'=>$rows,'summary'=>[],'note'=>'Current staff directory (read-only preview).'];
        }

        if ($this->contains($k, ['programmes', 'program-management', 'programs', 'academic-programs', 'courses', 'course', 'curriculum'])) {
            if (!$system instanceof mysqli) return null;
            $rows = $this->safeRows($system,
                "SELECT program_code, program_name, program_type, duration_years FROM academic_programs ORDER BY program_name ASC",
                ["SELECT code AS program_code, name AS program_name, type AS program_type, duration AS duration_years FROM programs ORDER BY name ASC"]);
            return ['kind'=>'table','columns'=>[['key'=>'program_name','label'=>'Programme'],['key'=>'program_code','label'=>'Code'],['key'=>'program_type','label'=>'Type'],['key'=>'duration_years','label'=>'Years']],'rows'=>$rows,'summary'=>[],'note'=>'Academic programmes configured in the system.'];
        }

        if ($this->contains($k, ['announcement', 'news', 'notice', 'circular', 'communication'])) {
            $rows = $this->announcements(12);
            return ['kind'=>'list','columns'=>[],'rows'=>$rows,'summary'=>[],'note'=>'Latest announcements/notices (read-only preview).'];
        }

        if ($this->contains($k, ['notification', 'inbox', 'message'])) {
            if ($isStudent) return null;
            $rows = $this->buildActivity(false);
            return ['kind'=>'list','columns'=>[],'rows'=>$rows,'summary'=>[],'note'=>'Your recent notifications/messages.'];
        }

        if ($this->contains($k, ['fees', 'student-fees', 'bursar', 'payments', 'financial', 'invoice', 'receipt', 'revenue', 'expenditure', 'budget', 'ledger', 'accounts', 'payroll', 'finance'])) {
            if (!$system instanceof mysqli) return null;
            if ($isStudent) {
                $id = (int) ($_SESSION['user_id'] ?? 0);
                $sum = $this->safeFirstRow($system, "SELECT COUNT(*) invoices, COALESCE(SUM(net_amount),0) billed, COALESCE(SUM(amount_paid),0) paid, COALESCE(SUM(balance),0) balance FROM student_invoices WHERE student_id = $id");
                if ($sum) {
                    return ['kind'=>'summary','columns'=>[],'rows'=>[],'summary'=>[['label'=>'Invoices','value'=>(string)($sum['invoices']??'0')],['label'=>'Billed','value'=>$this->money((float)($sum['billed']??0))],['label'=>'Paid','value'=>$this->money((float)($sum['paid']??0))],['label'=>'Balance','value'=>$this->money((float)($sum['balance']??0))]],'note'=>'Your fee summary. Open full module for details and receipts.'];
                }
            }
            $summary = $this->safeFirstRow($system, "SELECT COUNT(*) invoices, COALESCE(SUM(net_amount),0) billed, COALESCE(SUM(amount_paid),0) paid, COALESCE(SUM(balance),0) balance FROM student_invoices");
            if ($summary) {
                return ['kind'=>'summary','columns'=>[],'rows'=>[],'summary'=>[['label'=>'Invoices','value'=>(string)($summary['invoices']??'0')],['label'=>'Billed','value'=>$this->money((float)($summary['billed']??0))],['label'=>'Collected','value'=>$this->money((float)($summary['paid']??0))],['label'=>'Outstanding','value'=>$this->money((float)($summary['balance']??0))]],'note'=>'Financial summary (read-only preview). Open full module for transactions and actions.'];
            }
        }

        if ($this->contains($k, ['attendance'])) {
            if (!$system instanceof mysqli) return null;
            $rows = $this->safeRows($system,
                "SELECT date, COALESCE(subject,'') AS subject, status, COUNT(*) AS total FROM student_attendance GROUP BY date, subject, status ORDER BY date DESC LIMIT 40",
                ["SELECT date, '' AS subject, status, COUNT(*) AS total FROM attendance GROUP BY date, status ORDER BY date DESC LIMIT 40"]);
            if ($rows) return ['kind'=>'table','columns'=>[['key'=>'date','label'=>'Date'],['key'=>'subject','label'=>'Subject/Class'],['key'=>'status','label'=>'Status'],['key'=>'total','label'=>'Count']],'rows'=>$rows,'summary'=>[],'note'=>'Recent attendance summary (read-only preview).'];
        }

        if ($this->contains($k, ['timetable', 'schedule', 'calendar'])) {
            if (!$system instanceof mysqli) return null;
            $rows = $this->safeRows($system,
                "SELECT day_of_week AS day, start_time, end_time, COALESCE(subject,'') AS course, COALESCE(room,'') AS venue FROM timetable ORDER BY FIELD(day_of_week,'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'), start_time LIMIT 60",
                ["SELECT day_of_week AS day, start_time, end_time, CONCAT('Class ', COALESCE(class_id,'')) AS course, COALESCE(room,'') AS venue FROM timetables ORDER BY FIELD(day_of_week,'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'), start_time LIMIT 60"]);
            if ($rows) return ['kind'=>'table','columns'=>[['key'=>'day','label'=>'Day'],['key'=>'start_time','label'=>'Start'],['key'=>'end_time','label'=>'End'],['key'=>'course','label'=>'Course/Subject'],['key'=>'venue','label'=>'Venue']],'rows'=>$rows,'summary'=>[],'note'=>'Timetable preview. Open full module for full schedule management.'];
        }

        if ($this->contains($k, ['exam', 'result', 'grade', 'mark', 'transcript'])) {
            if (!$system instanceof mysqli) return null;
            $rows = $this->safeRows($system,
                "SELECT COALESCE(s.full_name, CONCAT('Student #', er.student_id)) AS student, COALESCE(e.name,'Exam') AS exam, er.marks_obtained AS score, er.grade, COALESCE(er.remarks,'') AS remarks FROM exam_results er LEFT JOIN students s ON s.id = er.student_id LEFT JOIN exams e ON e.id = er.exam_id ORDER BY er.id DESC LIMIT 40",
                ["SELECT COALESCE(student_id,'') AS student, exam_id AS exam, marks_obtained AS score, grade, remarks FROM exam_results ORDER BY id DESC LIMIT 40"]);
            if ($rows) return ['kind'=>'table','columns'=>[['key'=>'student','label'=>'Student'],['key'=>'exam','label'=>'Exam'],['key'=>'score','label'=>'Score'],['key'=>'grade','label'=>'Grade'],['key'=>'remarks','label'=>'Remarks']],'rows'=>$rows,'summary'=>[],'note'=>'Recent results preview. Open full module for full exam/result management.'];
        }

        if ($this->contains($k, ['library', 'book'])) {
            if (!$system instanceof mysqli) return null;
            $rows = $this->safeRows($system,
                "SELECT book_title AS title, author, COALESCE(category,'') AS category, CONCAT(COALESCE(available_copies,0),' / ',COALESCE(total_copies,0)) AS availability FROM library_books ORDER BY id DESC LIMIT 40",
                ["SELECT book_title AS title, author, category, total_copies AS availability FROM library_books ORDER BY id DESC LIMIT 40"]);
            if ($rows) return ['kind'=>'table','columns'=>[['key'=>'title','label'=>'Title'],['key'=>'author','label'=>'Author'],['key'=>'category','label'=>'Category'],['key'=>'availability','label'=>'Available/Total']],'rows'=>$rows,'summary'=>[],'note'=>'Library records preview.'];
        }

        if ($this->contains($k, ['asset', 'inventory', 'store', 'stock', 'procurement'])) {
            if (!$system instanceof mysqli) return null;
            $rows = $this->safeRows($system,
                "SELECT item_name AS item, category, quantity, COALESCE(status,'') AS status FROM inventory_items ORDER BY id DESC LIMIT 40",
                ["SELECT asset_name AS item, COALESCE(category_id,'') AS category, 1 AS quantity, COALESCE(status,'') AS status FROM assets ORDER BY id DESC LIMIT 40"]);
            if ($rows) return ['kind'=>'table','columns'=>[['key'=>'item','label'=>'Item'],['key'=>'category','label'=>'Category'],['key'=>'quantity','label'=>'Qty'],['key'=>'status','label'=>'Status']],'rows'=>$rows,'summary'=>[],'note'=>'Inventory/assets preview.'];
        }

        if ($this->contains($k, ['hostel', 'accommodation', 'room'])) {
            if (!$system instanceof mysqli) return null;
            $rows = $this->safeRows($system,
                "SELECT room_number AS room, hostel_name AS hostel, capacity, COALESCE(status,'') AS status FROM hostel_rooms ORDER BY room_number ASC LIMIT 40",
                ["SELECT room_number AS room, hostel_name AS hostel, capacity, status FROM hostel_rooms ORDER BY id DESC LIMIT 40"]);
            if ($rows) return ['kind'=>'table','columns'=>[['key'=>'room','label'=>'Room'],['key'=>'hostel','label'=>'Hostel'],['key'=>'capacity','label'=>'Capacity'],['key'=>'status','label'=>'Status']],'rows'=>$rows,'summary'=>[],'note'=>'Accommodation preview.'];
        }

        if ($this->contains($k, ['clinical', 'placement', 'rotation'])) {
            if (!$system instanceof mysqli) return null;
            $rows = $this->safeRows($system,
                "SELECT COALESCE(s.full_name, CONCAT('Student #', cp.student_id)) AS student, cp.facility_name AS facility, COALESCE(cp.facility_location,'') AS location, cp.start_date, cp.status FROM clinical_placements cp LEFT JOIN students s ON s.id = cp.student_id ORDER BY cp.id DESC LIMIT 40",
                ["SELECT student_id AS student, facility_name AS facility, facility_location AS location, start_date, status FROM clinical_placements ORDER BY id DESC LIMIT 40"]);
            if ($rows) return ['kind'=>'table','columns'=>[['key'=>'student','label'=>'Student'],['key'=>'facility','label'=>'Facility'],['key'=>'location','label'=>'Location'],['key'=>'start_date','label'=>'Start'],['key'=>'status','label'=>'Status']],'rows'=>$rows,'summary'=>[],'note'=>'Clinical placement preview.'];
        }

        return null;
    }

    private function studentSelf($system): ?array
    {
        if (!$system instanceof mysqli) return null;
        $id = (int) ($_SESSION['user_id'] ?? 0);
        if ($id <= 0) return null;
        $row = $this->safeFirstRow($system, "SELECT full_name, index_number, program, status, email, phone FROM students WHERE id = $id LIMIT 1");
        if (!$row) return null;
        $summary = [];
        foreach ([['full_name','Name'],['index_number','Index No.'],['program','Programme'],['status','Status'],['email','Email'],['phone','Phone']] as [$k,$label]) {
            if (isset($row[$k]) && $row[$k] !== '') $summary[] = ['label'=>$label,'value'=>(string)$row[$k]];
        }
        return ['kind'=>'summary','columns'=>[],'rows'=>[],'summary'=>$summary,'note'=>'Your student profile summary.'];
    }

    private function safeRows(mysqli $conn, string $sql, array $fallbacks = []): array
    {
        $rows = $this->allRows($conn, $sql);
        if ($rows) return $rows;
        foreach ($fallbacks as $q) {
            $rows = $this->allRows($conn, $q);
            if ($rows) return $rows;
        }
        return [];
    }

    private function safeFirstRow(mysqli $conn, string $sql, array $fallbacks = []): ?array
    {
        $row = $this->firstRow($conn, $sql);
        if ($row) return $row;
        foreach ($fallbacks as $q) {
            $row = $this->firstRow($conn, $q);
            if ($row) return $row;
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

    /**
     * Coerce a legacy module identifier (route string such as "timetable.php",
     * "director-academics.php#reports" or "../programs.php") into the clean
     * canonical slug the API serves.
     */
    private function normalizeKey(string $raw): string
    {
        $key = strtolower(trim($raw));
        if ($key === '') return '';
        $key = preg_split('/[?#]/', $key)[0] ?? '';
        $key = str_replace('\\', '/', $key);
        $key = preg_replace('#^[./]+#', '', $key);
        $key = preg_replace('#^.*/#', '', $key);
        $key = preg_replace('/\.(php|html?)$/', '', $key);
        $key = preg_replace('/[\s_]+/', '-', $key);
        $key = preg_replace('/[^a-z0-9-]/', '', $key);
        return trim((string) preg_replace('/-+/', '-', $key), '-');
    }

    /** Resolve a legacy/loose client key to one this role is actually allowed. */
    private function matchAllowedKey(string $raw, array $allowed): ?string
    {
        $normalized = $this->normalizeKey($raw);
        $squashRaw  = preg_replace('/[^a-z0-9]/', '', strtolower($raw));

        foreach (array_keys($allowed) as $candidate) {
            $candidate = (string) $candidate;
            if ($this->normalizeKey($candidate) === $normalized) return $candidate;
            if ($squashRaw !== '' && preg_replace('/[^a-z0-9]/', '', strtolower($candidate)) === $squashRaw) {
                return $candidate;
            }
        }

        foreach ($allowed as $candidateKey => $child) {
            $base = $this->normalizeKey((string) ($child['route'] ?? ''));
            if ($base === '') continue;
            if ($base === $normalized) return (string) $candidateKey;
            if ($squashRaw !== '' && preg_replace('/[^a-z0-9]/', '', $base) === $squashRaw) {
                return (string) $candidateKey;
            }
        }

        return null;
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

