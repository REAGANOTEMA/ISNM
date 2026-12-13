<?php
/**
 * HR & Staff API module.
 *
 * Route (via the canonical router):
 *   GET  /api/hr/overview
 *   GET  /api/hr/staff?q=&department=&status=&category=&page=&per_page=
 *   GET  /api/hr/staff_detail?id=
 *   GET  /api/hr/departments
 *   GET  /api/hr/payroll
 *   GET  /api/hr/leave
 *   GET  /api/hr/attendance
 *   GET  /api/hr/performance
 *   GET  /api/hr/recruitment
 *   GET  /api/hr/training
 *   POST /api/hr/update_staff
 *   POST /api/hr/record_attendance
 *   POST /api/hr/submit_leave
 *   POST /api/hr/review_leave
 *
 * Reads are live against the existing system database. Writes only insert new
 * rows or update a whitelisted set of staff fields — nothing is dropped,
 * truncated or reset.
 */
class Api_Hr
{
    private $auth;

    public function __construct($auth = null)
    {
        $this->auth = $auth instanceof EnterpriseAuth ? $auth : EnterpriseAuth::getInstance();
    }

    /* ------------------------------------------------------------------ */
    /* Read endpoints                                                     */
    /* ------------------------------------------------------------------ */

    public function overview(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $staff = $this->row($db,
            "SELECT COUNT(*) total,
                    SUM(CASE WHEN is_active=1 THEN 1 ELSE 0 END) active,
                    SUM(CASE WHEN staff_category='teaching' THEN 1 ELSE 0 END) teaching,
                    SUM(CASE WHEN staff_category='non-teaching' THEN 1 ELSE 0 END) non_teaching
             FROM staff") ?? [];

        $byDepartment = $this->rows($db,
            "SELECT COALESCE(NULLIF(department,''),'Unassigned') department,
                    COUNT(*) count
             FROM staff
             GROUP BY COALESCE(NULLIF(department,''),'Unassigned')
             ORDER BY count DESC");

        $byRole = $this->rows($db,
            "SELECT COALESCE(sr.role_name,'Unassigned') role_name, COUNT(*) count
             FROM staff s
             LEFT JOIN staff_roles sr ON sr.id = s.role_id
             GROUP BY COALESCE(sr.role_name,'Unassigned')
             ORDER BY count DESC");

        $payroll = $this->row($db,
            "SELECT COUNT(*) employees,
                    COALESCE(SUM(basic_salary),0) basic,
                    COALESCE(SUM(housing_allowance),0) housing,
                    COALESCE(SUM(transport_allowance),0) transport
             FROM payroll_employees WHERE status='active'") ?? [];

        $allowances = $this->scalar($db, "SELECT COALESCE(SUM(amount),0) FROM payroll_allowances");
        $deductions = $this->scalar($db, "SELECT COALESCE(SUM(amount),0) FROM payroll_deductions");
        $latestRun  = $this->row($db,
            "SELECT id, period, start_date, end_date, total_gross, total_net, status
             FROM payroll_runs ORDER BY id DESC LIMIT 1");

        $leaveTypes   = $this->scalar($db, "SELECT COUNT(*) FROM leave_types WHERE is_active=1");
        $pendingLeave = $this->scalar($db, "SELECT COUNT(*) FROM leave_requests WHERE status='pending'");

        $attendance = $this->row($db,
            "SELECT date, COUNT(*) total,
                    SUM(CASE WHEN status='Present' THEN 1 ELSE 0 END) present,
                    SUM(CASE WHEN status='Late' THEN 1 ELSE 0 END) late,
                    SUM(CASE WHEN status='Absent' THEN 1 ELSE 0 END) absent,
                    SUM(CASE WHEN status='On Leave' THEN 1 ELSE 0 END) on_leave
             FROM staff_attendance
             GROUP BY date ORDER BY date DESC LIMIT 1");

        $indicators = $this->rows($db,
            "SELECT id, indicator_name, indicator_category, target_value, actual_value, status
             FROM performance_indicators ORDER BY id LIMIT 8");

        $vacancies    = $this->scalar($db, "SELECT COUNT(*) FROM job_vacancies");
        $applications = $this->scalar($db, "SELECT COUNT(*) FROM recruitment_applications");
        $trainings    = $this->scalar($db, "SELECT COUNT(*) FROM staff_trainings");

        Response::success([
            'summary' => [
                'total'       => (int) ($staff['total'] ?? 0),
                'active'      => (int) ($staff['active'] ?? 0),
                'teaching'    => (int) ($staff['teaching'] ?? 0),
                'nonTeaching' => (int) ($staff['non_teaching'] ?? 0),
                'payrollEmployees' => (int) ($payroll['employees'] ?? 0),
                'payrollBasic'     => (float) ($payroll['basic'] ?? 0),
                'allowances'       => (float) $allowances,
                'deductions'       => (float) $deductions,
                'leaveTypes'       => $leaveTypes,
                'pendingLeave'     => $pendingLeave,
                'vacancies'        => $vacancies,
                'applications'     => $applications,
                'trainings'        => $trainings,
            ],
            'byDepartment' => array_map(function ($r) {
                return ['department' => $r['department'], 'count' => (int) $r['count']];
            }, $byDepartment),
            'byRole' => array_map(function ($r) {
                return ['role_name' => $r['role_name'], 'count' => (int) $r['count']];
            }, $byRole),
            'latestRun'    => $this->normaliseMoney($latestRun ? [$latestRun] : [], ['total_gross','total_net'])[0] ?? null,
            'attendance'   => $attendance ? [
                'date'     => $attendance['date'],
                'total'    => (int) $attendance['total'],
                'present'  => (int) $attendance['present'],
                'late'     => (int) $attendance['late'],
                'absent'   => (int) $attendance['absent'],
                'on_leave' => (int) $attendance['on_leave'],
            ] : null,
            'indicators'   => $indicators,
            'generatedAt'  => date('c'),
        ], 'HR overview loaded');
    }

    public function staff(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $page = $this->page();
        $per  = $this->perPage();
        $offset = ($page - 1) * $per;

        $q    = trim((string) ($_GET['q'] ?? ''));
        $dept = trim((string) ($_GET['department'] ?? ''));
        $status = trim((string) ($_GET['status'] ?? ''));
        $cat  = trim((string) ($_GET['category'] ?? ''));

        $where = ['1=1'];
        $types = '';
        $params = [];
        if ($q !== '') {
            $where[] = '(s.full_name LIKE ? OR s.staff_id LIKE ? OR s.email LIKE ? OR s.position LIKE ?)';
            $types .= 'ssss';
            $like = '%' . $q . '%';
            array_push($params, $like, $like, $like, $like);
        }
        if ($dept !== '') { $where[] = 's.department = ?'; $types .= 's'; $params[] = $dept; }
        if ($status !== '') { $where[] = 's.status = ?'; $types .= 's'; $params[] = $status; }
        if ($cat !== '') { $where[] = 's.staff_category = ?'; $types .= 's'; $params[] = $cat; }
        $whereSql = implode(' AND ', $where);

        $total = $this->scalarParam($db,
            "SELECT COUNT(*) FROM staff s WHERE $whereSql", $types, $params);

        $listParams = $params;
        $listParams[] = $per;
        $listParams[] = $offset;
        $listTypes = $types . 'ii';

        $items = $this->rowsParam($db,
            "SELECT s.id, s.staff_id, s.full_name, s.email, s.phone, s.position,
                    s.department, COALESCE(sr.role_name,'') role_name, s.role_id,
                    s.is_active, s.status, s.staff_category, s.gender, s.hire_date,
                    s.profile_photo, s.highest_qualification
             FROM staff s
             LEFT JOIN staff_roles sr ON sr.id = s.role_id
             WHERE $whereSql
             ORDER BY s.full_name ASC
             LIMIT ? OFFSET ?", $listTypes, $listParams);

        $departments = $this->rows($db,
            "SELECT DISTINCT department FROM staff
             WHERE department IS NOT NULL AND department <> '' ORDER BY department");

        Response::success([
            'items'   => $items,
            'total'   => $total,
            'page'    => $page,
            'perPage' => $per,
            'pages'   => (int) ceil($total / $per),
            'departments' => array_map(function ($r) { return $r['department']; }, $departments),
        ], 'Staff directory loaded');
    }

    public function staff_detail(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $id = (int) ($_GET['id'] ?? 0);
        if ($id <= 0) {
            Response::error('A valid staff id is required.', 422);
        }

        $staff = $this->rowParam($db,
            "SELECT s.id, s.staff_id, s.full_name, s.email, s.phone, s.date_of_birth,
                    s.gender, s.position, s.department, s.role_id,
                    COALESCE(sr.role_name,'') role_name, s.is_active, s.status, s.hire_date,
                    s.profile_photo, s.staff_category, s.highest_qualification,
                    s.year_of_experience, s.address, s.marital_status, s.nationality, s.religion
             FROM staff s
             LEFT JOIN staff_roles sr ON sr.id = s.role_id
             WHERE s.id = ? LIMIT 1", 'i', [$id]);
        if (!$staff) {
            Response::error('Staff member not found.', 404);
        }

        $profile = $this->rowParam($db,
            "SELECT * FROM staff_profiles WHERE staff_id = ? LIMIT 1", 'i', [$id]);
        $payroll = $this->rowParam($db,
            "SELECT id, staff_id, bank_name, bank_account, salary_type, salary_grade,
                    basic_salary, housing_allowance, transport_allowance, hire_date, status
             FROM payroll_employees WHERE staff_id = ? LIMIT 1", 'i', [$id]);
        if ($payroll) {
            $payroll = $this->normaliseMoney([$payroll], ['basic_salary','housing_allowance','transport_allowance'])[0];
        }

        $allowances = $this->normaliseMoney($this->rowsParam($db,
            "SELECT id, allowance_type, amount, month, is_recurring, created_at
             FROM payroll_allowances WHERE staff_id = ? ORDER BY id DESC LIMIT 24",
            'i', [$id]), 'amount');

        $deductions = $this->normaliseMoney($this->rowsParam($db,
            "SELECT id, deduction_type, amount, month, is_recurring, created_at
             FROM payroll_deductions WHERE staff_id = ? ORDER BY id DESC LIMIT 24",
            'i', [$id]), 'amount');

        $leave = $this->rowsParam($db,
            "SELECT lb.id, lb.year, lb.total_days, lb.used_days, lb.remaining_days,
                    COALESCE(lt.type_name, lt.leave_type_name, 'Leave') leave_type
             FROM leave_balances lb
             LEFT JOIN leave_types lt ON lt.id = lb.leave_type_id
             WHERE lb.staff_id = ?
             ORDER BY lb.year DESC, leave_type ASC LIMIT 30", 'i', [$id]);

        $attendance = $this->rowsParam($db,
            "SELECT id, date, status, time_in, time_out, remarks
             FROM staff_attendance WHERE staff_id = ?
             ORDER BY date DESC LIMIT 20", 'i', [$id]);

        $requests = $this->rowsParam($db,
            "SELECT lr.id, lr.start_date, lr.end_date, lr.reason, lr.status, lr.created_at,
                    COALESCE(lt.type_name, lt.leave_type_name, 'Leave') leave_type
             FROM leave_requests lr
             LEFT JOIN leave_types lt ON lt.id = lr.leave_type_id
             WHERE lr.staff_id = ?
             ORDER BY lr.id DESC LIMIT 10", 'i', [$id]);

        Response::success([
            'staff'      => $staff,
            'profile'    => $profile,
            'payroll'    => $payroll,
            'allowances' => $allowances,
            'deductions' => $deductions,
            'leave'      => $leave,
            'attendance' => $attendance,
            'requests'   => $requests,
        ], 'Staff record loaded');
    }

    public function departments(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $departments = $this->rows($db,
            "SELECT d.id, d.name, d.code, d.status,
                    (SELECT COUNT(*) FROM staff s WHERE s.department = d.name) staff_count,
                    (SELECT COUNT(*) FROM staff s WHERE s.department = d.name AND s.is_active = 1) active_count
             FROM departments d ORDER BY d.name ASC");

        $staffDepartments = $this->rows($db,
            "SELECT id, department_name, department_code, department_level, description, is_active
             FROM staff_departments ORDER BY department_name ASC");

        $byDepartment = $this->rows($db,
            "SELECT COALESCE(NULLIF(department,''),'Unassigned') department, COUNT(*) count
             FROM staff
             GROUP BY COALESCE(NULLIF(department,''),'Unassigned')
             ORDER BY count DESC");

        Response::success([
            'departments'     => $departments,
            'staffDepartments'=> $staffDepartments,
            'byDepartment'    => array_map(function ($r) {
                return ['department' => $r['department'], 'count' => (int) $r['count']];
            }, $byDepartment),
        ], 'Departments loaded');
    }

    public function payroll(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $employees = $this->normaliseMoney($this->rows($db,
            "SELECT e.id, e.staff_id,
                    COALESCE(s.full_name, CONCAT('Staff #', e.staff_id)) staff_name,
                    s.position, s.department,
                    e.basic_salary, e.housing_allowance, e.transport_allowance,
                    (COALESCE(e.basic_salary,0)+COALESCE(e.housing_allowance,0)+COALESCE(e.transport_allowance,0)) gross,
                    e.bank_name, e.status
             FROM payroll_employees e
             LEFT JOIN staff s ON s.id = e.staff_id
             ORDER BY staff_name ASC"),
            ['basic_salary','housing_allowance','transport_allowance','gross']);

        $summary = $this->row($db,
            "SELECT COUNT(*) employees,
                    COALESCE(SUM(basic_salary),0) basic,
                    COALESCE(SUM(housing_allowance),0) housing,
                    COALESCE(SUM(transport_allowance),0) transport
             FROM payroll_employees WHERE status='active'") ?? [];
        $allowances = $this->scalar($db, "SELECT COALESCE(SUM(amount),0) FROM payroll_allowances");
        $deductions = $this->scalar($db, "SELECT COALESCE(SUM(amount),0) FROM payroll_deductions");

        $allowanceTypes = $this->rows($db,
            "SELECT id, allowance_code, allowance_name, is_taxable, status
             FROM payroll_allowance_types ORDER BY allowance_name ASC");
        $deductionTypes = $this->rows($db,
            "SELECT id, deduction_code, deduction_name, is_statutory, category, status
             FROM payroll_deduction_types ORDER BY deduction_name ASC");
        $runs = $this->normaliseMoney($this->rows($db,
            "SELECT id, period, start_date, end_date, total_gross, total_net, status
             FROM payroll_runs ORDER BY id DESC LIMIT 12"), ['total_gross','total_net']);
        $periods = $this->rows($db,
            "SELECT id, period_name, start_date, end_date, status
             FROM payroll_periods ORDER BY start_date DESC LIMIT 12");

        Response::success([
            'employees' => $employees,
            'summary' => [
                'employees' => (int) ($summary['employees'] ?? 0),
                'basic'     => (float) ($summary['basic'] ?? 0),
                'housing'   => (float) ($summary['housing'] ?? 0),
                'transport' => (float) ($summary['transport'] ?? 0),
                'allowances'=> (float) $allowances,
                'deductions'=> (float) $deductions,
            ],
            'allowanceTypes' => $allowanceTypes,
            'deductionTypes' => $deductionTypes,
            'runs'    => $runs,
            'periods' => $periods,
        ], 'Payroll loaded');
    }

    public function leave(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $types = $this->rows($db,
            "SELECT id, COALESCE(NULLIF(type_name,''), leave_type_name, 'Leave') type_name,
                    days_per_year, default_days, is_paid, is_active
             FROM leave_types ORDER BY type_name ASC");

        $requests = $this->rows($db,
            "SELECT lr.id, lr.staff_id,
                    COALESCE(s.full_name, CONCAT('Staff #', lr.staff_id)) staff_name,
                    COALESCE(lt.type_name, lt.leave_type_name, 'Leave') leave_type,
                    lr.start_date, lr.end_date, lr.reason, lr.status, lr.created_at
             FROM leave_requests lr
             LEFT JOIN staff s ON s.id = lr.staff_id
             LEFT JOIN leave_types lt ON lt.id = lr.leave_type_id
             ORDER BY lr.id DESC LIMIT 60");

        $summary = $this->row($db,
            "SELECT COUNT(*) balances, COALESCE(SUM(remaining_days),0) remaining
             FROM leave_balances") ?? [];

        $byType = $this->rows($db,
            "SELECT COALESCE(lt.type_name, lt.leave_type_name, 'Leave') leave_type,
                    COUNT(*) entries, COALESCE(SUM(lb.remaining_days),0) remaining
             FROM leave_balances lb
             LEFT JOIN leave_types lt ON lt.id = lb.leave_type_id
             GROUP BY leave_type ORDER BY remaining DESC");

        Response::success([
            'types'    => $types,
            'requests' => $requests,
            'summary'  => [
                'balances'  => (int) ($summary['balances'] ?? 0),
                'remaining' => (float) ($summary['remaining'] ?? 0),
                'pending'   => $this->scalar($db, "SELECT COUNT(*) FROM leave_requests WHERE status='pending'"),
            ],
            'byType' => array_map(function ($r) {
                return ['leave_type' => $r['leave_type'], 'entries' => (int) $r['entries'], 'remaining' => (float) $r['remaining']];
            }, $byType),
        ], 'Leave data loaded');
    }

    public function attendance(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $latest = $this->row($db, "SELECT MAX(date) d FROM staff_attendance");
        $date = $latest['d'] ?? null;

        $rows = [];
        $summary = null;
        if ($date) {
            $rows = $this->rowsParam($db,
                "SELECT a.id, a.staff_id,
                        COALESCE(s.full_name, CONCAT('Staff #', a.staff_id)) staff_name,
                        s.department, a.date, a.status, a.time_in, a.time_out, a.remarks
                 FROM staff_attendance a
                 LEFT JOIN staff s ON s.id = a.staff_id
                 WHERE a.date = ?
                 ORDER BY FIELD(a.status,'Absent','Late','On Leave','Present'), staff_name", 's', [$date]);
            $summary = $this->rowParam($db,
                "SELECT COUNT(*) total,
                        SUM(CASE WHEN status='Present' THEN 1 ELSE 0 END) present,
                        SUM(CASE WHEN status='Late' THEN 1 ELSE 0 END) late,
                        SUM(CASE WHEN status='Absent' THEN 1 ELSE 0 END) absent,
                        SUM(CASE WHEN status='On Leave' THEN 1 ELSE 0 END) on_leave
                 FROM staff_attendance WHERE date = ?", 's', [$date]);
            if ($summary) {
                $summary = array_map(function ($v) { return (int) $v; }, $summary);
            }
        }

        $recent = $this->rows($db,
            "SELECT date, status, COUNT(*) count
             FROM staff_attendance
             GROUP BY date, status
             ORDER BY date DESC LIMIT 80");

        Response::success([
            'latestDate' => $date,
            'summary'    => $summary,
            'rows'       => $rows,
            'recent'     => array_map(function ($r) {
                return ['date' => $r['date'], 'status' => $r['status'], 'count' => (int) $r['count']];
            }, $recent),
        ], 'Attendance loaded');
    }

    public function performance(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $indicators = $this->rows($db,
            "SELECT id, indicator_name, indicator_category, target_value, actual_value, status
             FROM performance_indicators ORDER BY indicator_category ASC, id ASC");

        $appraisals = $this->rows($db,
            "SELECT a.id, a.staff_id,
                    COALESCE(s.full_name, CONCAT('Staff #', a.staff_id)) staff_name,
                    a.appraisal_period, a.rating, a.comments, a.status, a.created_at
             FROM appraisals a
             LEFT JOIN staff s ON s.id = a.staff_id
             ORDER BY a.id DESC LIMIT 40");

        Response::success([
            'indicators' => array_map(function ($r) {
                return [
                    'id' => (int) $r['id'],
                    'indicator_name' => $r['indicator_name'],
                    'indicator_category' => $r['indicator_category'],
                    'target_value' => (float) $r['target_value'],
                    'actual_value' => $r['actual_value'] === null ? null : (float) $r['actual_value'],
                    'status' => $r['status'],
                ];
            }, $indicators),
            'appraisals' => $appraisals,
        ], 'Performance data loaded');
    }

    public function recruitment(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $vacancies = $this->rows($db,
            "SELECT v.id, v.title, v.department_id, d.name department_name, v.salary_range,
                    v.status, v.posted_date, v.closing_date,
                    (SELECT COUNT(*) FROM recruitment_applications a WHERE a.vacancy_id = v.id) applications
             FROM job_vacancies v
             LEFT JOIN departments d ON d.id = v.department_id
             ORDER BY v.id DESC LIMIT 40");

        $applications = $this->rows($db,
            "SELECT a.id, a.vacancy_id, v.title vacancy_title, a.applicant_name,
                    a.applicant_email, a.applicant_phone, a.status, a.created_at
             FROM recruitment_applications a
             LEFT JOIN job_vacancies v ON v.id = a.vacancy_id
             ORDER BY a.id DESC LIMIT 40");

        Response::success([
            'vacancies' => array_map(function ($r) {
                $r['applications'] = (int) $r['applications'];
                return $r;
            }, $vacancies),
            'applications' => $applications,
        ], 'Recruitment loaded');
    }

    public function training(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $trainings = $this->normaliseMoney($this->rows($db,
            "SELECT t.id, t.staff_id,
                    COALESCE(s.full_name, CONCAT('Staff #', t.staff_id)) staff_name,
                    t.training_name, t.training_type, t.provider,
                    t.start_date, t.end_date, t.status, t.cost
             FROM staff_trainings t
             LEFT JOIN staff s ON s.id = t.staff_id
             ORDER BY t.id DESC LIMIT 60"), 'cost');

        $catalogue = $this->rows($db,
            "SELECT id, name, training_type, provider, start_date, end_date, max_participants, status
             FROM trainings ORDER BY id DESC LIMIT 40");

        $totalCost = $this->scalar($db, "SELECT COALESCE(SUM(cost),0) FROM staff_trainings");

        Response::success([
            'trainings' => $trainings,
            'catalogue' => $catalogue,
            'summary'   => ['records' => count($trainings), 'totalCost' => (float) $totalCost],
        ], 'Training data loaded');
    }

    /* ------------------------------------------------------------------ */
    /* Write endpoints                                                    */
    /* ------------------------------------------------------------------ */

    public function update_staff(): void
    {
        $db = $this->guard();
        $this->requirePost();
        $input = $this->readInput();

        $id = (int) ($input['id'] ?? 0);
        if ($id <= 0) {
            Response::error('A valid staff id is required.', 422);
        }

        $allowed = [
            'full_name', 'email', 'phone', 'position', 'department', 'status',
            'is_active', 'staff_category', 'gender', 'hire_date', 'address',
            'highest_qualification', 'year_of_experience', 'marital_status', 'nationality',
        ];
        $set = [];
        $types = '';
        $params = [];
        foreach ($allowed as $field) {
            if (!array_key_exists($field, $input)) continue;
            if ($field === 'email') {
                $email = trim((string) $input[$field]);
                if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
                    Response::error('Please enter a valid email address.', 422);
                }
                $set[] = '`email` = ?';
                $types .= 's';
                $params[] = $email;
            } elseif ($field === 'is_active') {
                $set[] = '`is_active` = ?';
                $types .= 'i';
                $params[] = ((int) $input[$field]) ? 1 : 0;
            } elseif ($field === 'year_of_experience') {
                $set[] = '`year_of_experience` = ?';
                $types .= 'i';
                $params[] = (int) $input[$field];
            } else {
                $set[] = '`' . $field . '` = ?';
                $types .= 's';
                $params[] = trim((string) $input[$field]);
            }
        }

        if (!$set) {
            Response::error('No editable fields were provided.', 422);
        }

        $stmt = $db->prepare("UPDATE staff SET " . implode(', ', $set) . ", `updated_at` = NOW() WHERE id = ?");
        if (!$stmt) {
            Response::error('Could not prepare the staff update.', 500);
        }
        $types .= 'i';
        $params[] = $id;
        $bind = [$types];
        foreach ($params as $i => $_) { $bind[] = &$params[$i]; }
        $stmt->bind_param(...$bind);
        if (!$stmt->execute()) {
            $err = $stmt->error;
            $stmt->close();
            Response::error('Staff update failed: ' . $err, 500);
        }
        $stmt->close();

        $row = $this->rowParam($db,
            "SELECT id, staff_id, full_name, email, phone, position, department, status, is_active
             FROM staff WHERE id = ? LIMIT 1", 'i', [$id]);
        Response::success(['staff' => $row], 'Staff record updated');
    }

    public function record_attendance(): void
    {
        $db = $this->guard();
        $this->requirePost();
        $input = $this->readInput();

        $staffId = (int) ($input['staff_id'] ?? 0);
        $status  = trim((string) ($input['status'] ?? 'Present'));
        $date    = $this->validDate((string) ($input['date'] ?? date('Y-m-d')));
        $remarks = trim((string) ($input['remarks'] ?? ''));

        if ($staffId <= 0) {
            Response::error('A valid staff member is required.', 422);
        }
        if ($date === null) {
            Response::error('A valid attendance date is required.', 422);
        }
        $allowedStatus = ['Present', 'Late', 'Absent', 'On Leave'];
        if (!in_array($status, $allowedStatus, true)) {
            $status = 'Present';
        }

        $stmt = $db->prepare(
            "INSERT INTO staff_attendance (staff_id, date, status, remarks, recorded_by)
             VALUES (?, ?, ?, ?, ?)");
        if (!$stmt) {
            Response::error('Could not prepare the attendance record.', 500);
        }
        $by = (int) $this->auth->getUserId();
        $stmt->bind_param('isssi', $staffId, $date, $status, $remarks, $by);
        if (!$stmt->execute()) {
            $err = $stmt->error;
            $stmt->close();
            Response::error('Attendance could not be recorded: ' . $err, 500);
        }
        $newId = $stmt->insert_id;
        $stmt->close();

        Response::success(['id' => $newId], 'Attendance recorded');
    }

    public function submit_leave(): void
    {
        $db = $this->guard();
        $this->requirePost();
        $input = $this->readInput();

        $staffId = (int) ($input['staff_id'] ?? 0);
        $typeId  = (int) ($input['leave_type_id'] ?? 0);
        $start   = $this->validDate((string) ($input['start_date'] ?? ''));
        $end     = $this->validDate((string) ($input['end_date'] ?? ''));
        $reason  = trim((string) ($input['reason'] ?? ''));

        if ($staffId <= 0) {
            Response::error('A valid staff member is required.', 422);
        }
        if ($typeId <= 0) {
            Response::error('A valid leave type is required.', 422);
        }
        if ($start === null || $end === null) {
            Response::error('Valid start and end dates are required.', 422);
        }
        if ($end < $start) {
            Response::error('The end date cannot be before the start date.', 422);
        }

        $stmt = $db->prepare(
            "INSERT INTO leave_requests (staff_id, leave_type_id, start_date, end_date, reason, status)
             VALUES (?, ?, ?, ?, ?, 'pending')");
        if (!$stmt) {
            Response::error('Could not prepare the leave request.', 500);
        }
        $stmt->bind_param('iisss', $staffId, $typeId, $start, $end, $reason);
        if (!$stmt->execute()) {
            $err = $stmt->error;
            $stmt->close();
            Response::error('Leave request could not be submitted: ' . $err, 500);
        }
        $newId = $stmt->insert_id;
        $stmt->close();

        Response::success(['id' => $newId], 'Leave request submitted');
    }

    public function review_leave(): void
    {
        $db = $this->guard();
        $this->requirePost();
        $input = $this->readInput();

        $id = (int) ($input['id'] ?? 0);
        $status = trim((string) ($input['status'] ?? ''));
        $allowed = ['pending', 'approved', 'rejected', 'cancelled'];
        if ($id <= 0) {
            Response::error('A valid leave request id is required.', 422);
        }
        if (!in_array($status, $allowed, true)) {
            Response::error('Unsupported leave status.', 422);
        }

        $stmt = $db->prepare("UPDATE leave_requests SET status = ?, reviewed_by = ? WHERE id = ?");
        if (!$stmt) {
            Response::error('Could not prepare the leave review.', 500);
        }
        $by = (int) $this->auth->getUserId();
        $stmt->bind_param('sii', $status, $by, $id);
        if (!$stmt->execute()) {
            $err = $stmt->error;
            $stmt->close();
            Response::error('Leave review could not be saved: ' . $err, 500);
        }
        $stmt->close();

        Response::success(['id' => $id, 'status' => $status], 'Leave request updated');
    }

    /* ------------------------------------------------------------------ */
    /* Helpers                                                            */
    /* ------------------------------------------------------------------ */

    private function guard(): mysqli
    {
        $this->auth->requireAuth();

        $role = strtolower((string) ($_SESSION['role'] ?? ''));
        $allowed = ['hr', 'human resource', 'principal', 'deputy principal',
                    'director general', 'ceo', 'director', 'administrator', 'admin', 'secretary'];
        $ok = false;
        foreach ($allowed as $needle) {
            if ($needle !== '' && strpos($role, $needle) !== false) {
                $ok = true;
                break;
            }
        }
        if (!$ok) {
            Response::forbidden('This staff workspace is restricted to authorised human resource offices.');
        }

        $db = getSystemConnection();
        if (!$db instanceof mysqli) {
            Response::error('Staff data is temporarily unavailable.', 503);
        }
        return $db;
    }

    private function requireGet(): void
    {
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
            Response::methodNotAllowed('GET');
        }
    }

    private function requirePost(): void
    {
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
            Response::methodNotAllowed('POST');
        }
    }

    private function page(): int
    {
        return max(1, (int) ($_GET['page'] ?? 1));
    }

    private function perPage(): int
    {
        return max(5, min(100, (int) ($_GET['per_page'] ?? 15)));
    }

    private function validDate(string $value): ?string
    {
        $value = trim($value);
        if ($value === '') return null;
        $dt = date_create($value);
        return $dt ? $dt->format('Y-m-d') : null;
    }

    private function readInput(): array
    {
        $contentType = strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? ''));
        if (strpos($contentType, 'multipart/form-data') !== false || strpos($contentType, 'application/x-www-form-urlencoded') !== false) {
            return is_array($_POST) ? $_POST : [];
        }
        $raw = file_get_contents('php://input');
        if (is_string($raw) && trim($raw) !== '') {
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) return $decoded;
            parse_str($raw, $form);
            if (!empty($form)) return $form;
        }
        return is_array($_POST) ? $_POST : [];
    }

    private function normaliseMoney(array $rows, string|array $columns): array
    {
        $cols = is_array($columns) ? $columns : [$columns];
        foreach ($rows as &$row) {
            foreach ($cols as $col) {
                if (isset($row[$col]) || array_key_exists($col, $row)) {
                    $row[$col] = (float) $row[$col];
                }
            }
        }
        return $rows;
    }

    private function scalar(mysqli $db, string $sql): int
    {
        $row = $this->row($db, $sql);
        return $row ? (int) reset($row) : 0;
    }

    private function row(mysqli $db, string $sql): ?array
    {
        $result = @$db->query($sql);
        if (!$result) return null;
        $row = $result->fetch_assoc();
        return $row ?: null;
    }

    private function rows(mysqli $db, string $sql): array
    {
        $result = @$db->query($sql);
        if (!$result) return [];
        $out = [];
        while ($row = $result->fetch_assoc()) $out[] = $row;
        return $out;
    }

    private function scalarParam(mysqli $db, string $sql, string $types, array $params): int
    {
        $row = $this->rowParam($db, $sql, $types, $params);
        return $row ? (int) reset($row) : 0;
    }

    private function rowParam(mysqli $db, string $sql, string $types, array $params): ?array
    {
        $stmt = @$db->prepare($sql);
        if (!$stmt) return null;
        if ($types !== '' && $params) {
            $bind = [$types];
            foreach ($params as $i => $_) { $bind[] = &$params[$i]; }
            $stmt->bind_param(...$bind);
        }
        $stmt->execute();
        $result = $stmt->get_result();
        $row = $result ? $result->fetch_assoc() : null;
        $stmt->close();
        return $row ?: null;
    }

    private function rowsParam(mysqli $db, string $sql, string $types, array $params): array
    {
        $stmt = @$db->prepare($sql);
        if (!$stmt) return [];
        if ($types !== '' && $params) {
            $bind = [$types];
            foreach ($params as $i => $_) { $bind[] = &$params[$i]; }
            $stmt->bind_param(...$bind);
        }
        $stmt->execute();
        $result = $stmt->get_result();
        $out = [];
        if ($result) {
            while ($row = $result->fetch_assoc()) $out[] = $row;
        }
        $stmt->close();
        return $out;
    }
}
