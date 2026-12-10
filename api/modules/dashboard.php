<?php
/**
 * Dashboard API Module
 * Role-aware dashboard data for the React + TypeScript frontend.
 *
 * Routes:
 *   GET /api/dashboard/overview  â€” user, role modules, real stats, announcements
 *   GET /api/dashboard/modules   â€” grouped role-specific modules only
 *   GET /api/dashboard/module    â€” inline read-only data for a single module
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
                'hint'  => 'Database unavailable â€” please contact ICT',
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
            $stats[] = ['label' => 'Programme',      'value' => (string) ($row['program'] ?: 'â€”'),          'hint' => 'Current programme', 'tone' => 'blue', 'icon' => 'book'];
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
                "SELECT attendance_date AS date, class_name AS class, status, COUNT(*) AS total FROM student_attendance GROUP BY attendance_date, class_name, status ORDER BY attendance_date DESC LIMIT 30",
                ["SELECT date, class_name AS class, status, COUNT(*) AS total FROM attendance GROUP BY date, class_name, status ORDER BY date DESC LIMIT 30"]);
            if ($rows) return ['kind'=>'table','columns'=>[['key'=>'date','label'=>'Date'],['key'=>'class','label'=>'Class'],['key'=>'status','label'=>'Status'],['key'=>'total','label'=>'Count']],'rows'=>$rows,'summary'=>[],'note'=>'Recent attendance summary (read-only preview).'];
        }

        if ($this->contains($k, ['timetable', 'schedule', 'calendar'])) {
            if (!$system instanceof mysqli) return null;
            $rows = $this->safeRows($system,
                "SELECT day_of_week AS day, start_time, end_time, course_name AS course, venue FROM timetables ORDER BY FIELD(day_of_week,'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'), start_time LIMIT 40",
                ["SELECT day, start_time, end_time, subject AS course, venue FROM timetable ORDER BY id DESC LIMIT 40"]);
            if ($rows) return ['kind'=>'table','columns'=>[['key'=>'day','label'=>'Day'],['key'=>'start_time','label'=>'Start'],['key'=>'end_time','label'=>'End'],['key'=>'course','label'=>'Course/Subject'],['key'=>'venue','label'=>'Venue']],'rows'=>$rows,'summary'=>[],'note'=>'Timetable preview. Open full module for full schedule management.'];
        }

        if ($this->contains($k, ['exam', 'result', 'grade', 'mark', 'transcript'])) {
            if (!$system instanceof mysqli) return null;
            $rows = $this->safeRows($system,
                "SELECT s.full_name AS student, er.course_name AS course, er.score, er.grade, er.term FROM exam_results er LEFT JOIN students s ON s.id = er.student_id ORDER BY er.id DESC LIMIT 40",
                ["SELECT student_name AS student, subject AS course, marks AS score, grade, term FROM results ORDER BY id DESC LIMIT 40"]);
            if ($rows) return ['kind'=>'table','columns'=>[['key'=>'student','label'=>'Student'],['key'=>'course','label'=>'Course'],['key'=>'score','label'=>'Score'],['key'=>'grade','label'=>'Grade'],['key'=>'term','label'=>'Term']],'rows'=>$rows,'summary'=>[],'note'=>'Recent results preview. Open full module for full exam/result management.'];
        }

        if ($this->contains($k, ['library', 'book'])) {
            if (!$system instanceof mysqli) return null;
            $rows = $this->safeRows($system,
                "SELECT title, author, category, status FROM library_books ORDER BY id DESC LIMIT 40",
                ["SELECT title, author, category, status FROM books ORDER BY id DESC LIMIT 40"]);
            if ($rows) return ['kind'=>'table','columns'=>[['key'=>'title','label'=>'Title'],['key'=>'author','label'=>'Author'],['key'=>'category','label'=>'Category'],['key'=>'status','label'=>'Status']],'rows'=>$rows,'summary'=>[],'note'=>'Library records preview.'];
        }

        if ($this->contains($k, ['asset', 'inventory', 'store', 'stock', 'procurement'])) {
            if (!$system instanceof mysqli) return null;
            $rows = $this->safeRows($system,
                "SELECT item_name AS item, category, quantity, condition_status AS status FROM inventory_items ORDER BY id DESC LIMIT 40",
                ["SELECT name AS item, category, quantity, status FROM assets ORDER BY id DESC LIMIT 40"]);
            if ($rows) return ['kind'=>'table','columns'=>[['key'=>'item','label'=>'Item'],['key'=>'category','label'=>'Category'],['key'=>'quantity','label'=>'Qty'],['key'=>'status','label'=>'Status']],'rows'=>$rows,'summary'=>[],'note'=>'Inventory/assets preview.'];
        }

        if ($this->contains($k, ['hostel', 'accommodation', 'room'])) {
            if (!$system instanceof mysqli) return null;
            $rows = $this->safeRows($system,
                "SELECT room_name AS room, room_type AS type, capacity, status FROM hostel_rooms ORDER BY room_name ASC LIMIT 40",
                ["SELECT name AS room, type, capacity, status FROM rooms ORDER BY name ASC LIMIT 40"]);
            if ($rows) return ['kind'=>'table','columns'=>[['key'=>'room','label'=>'Room'],['key'=>'type','label'=>'Type'],['key'=>'capacity','label'=>'Capacity'],['key'=>'status','label'=>'Status']],'rows'=>$rows,'summary'=>[],'note'=>'Accommodation preview.'];
        }

        if ($this->contains($k, ['clinical', 'placement', 'rotation'])) {
            if (!$system instanceof mysqli) return null;
            $rows = $this->safeRows($system,
                "SELECT student_name AS student, facility, department, start_date, status FROM clinical_placements ORDER BY id DESC LIMIT 40",
                ["SELECT student_name AS student, hospital AS facility, ward AS department, start_date, status FROM placements ORDER BY id DESC LIMIT 40"]);
            if ($rows) return ['kind'=>'table','columns'=>[['key'=>'student','label'=>'Student'],['key'=>'facility','label'=>'Facility'],['key'=>'department','label'=>'Department'],['key'=>'start_date','label'=>'Start'],['key'=>'status','label'=>'Status']],'rows'=>$rows,'summary'=>[],'note'=>'Clinical placement preview.'];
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
    }    /* --------------------------------------------------------------------- */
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

