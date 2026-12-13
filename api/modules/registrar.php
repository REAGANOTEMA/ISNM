<?php
/**
 * Registrar / Academic Records API module.
 *
 * Route (via the canonical router):
 *   GET  /api/registrar/overview
 *   GET  /api/registrar/students?q=&program=&status=&gender=&page=&per_page=
 *   GET  /api/registrar/student?id=
 *   GET  /api/registrar/admissions
 *   GET  /api/registrar/programs
 *   GET  /api/registrar/courses?q=&program=&level=&page=&per_page=
 *   GET  /api/registrar/results?q=&page=&per_page=
 *   GET  /api/registrar/attendance?q=&page=&per_page=
 *   GET  /api/registrar/discipline
 *   GET  /api/registrar/calendar
 *   GET  /api/registrar/settings
 *   POST /api/registrar/update_student
 *   POST /api/registrar/record_discipline
 *
 * Read endpoints are live against the existing system database. Write
 * endpoints only update a whitelist of student profile fields or insert new
 * discipline rows — nothing is dropped, truncated or reset.
 */
class Api_Registrar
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

        $students = $this->row($db,
            "SELECT COUNT(*) total,
                    COALESCE(SUM(CASE WHEN LOWER(COALESCE(status,'')) IN ('active','enrolled','registered','continuing') THEN 1 ELSE 0 END),0) active,
                    COALESCE(SUM(CASE WHEN LOWER(COALESCE(gender,'')) IN ('male','m') THEN 1 ELSE 0 END),0) male,
                    COALESCE(SUM(CASE WHEN LOWER(COALESCE(gender,'')) IN ('female','f') THEN 1 ELSE 0 END),0) female
             FROM students") ?? [];

        $programs = $this->scalar($db, "SELECT COUNT(*) c FROM academic_programs");
        $courses  = $this->scalar($db, "SELECT COUNT(*) c FROM course_catalog");
        $pendingAdmissions = $this->scalar($db,
            "SELECT COUNT(*) c FROM pending_students WHERE LOWER(COALESCE(status,'')) NOT IN ('approved','rejected')");
        $applicants = $this->scalar($db, "SELECT COUNT(*) c FROM applicants");
        $openCases = $this->scalar($db,
            "SELECT COUNT(*) c FROM student_discipline WHERE LOWER(COALESCE(status,'')) NOT IN ('resolved','closed')");

        $fees = $this->row($db,
            "SELECT COALESCE(SUM(total_fees),0) billed,
                    COALESCE(SUM(total_paid),0) paid,
                    COALESCE(SUM(balance),0) outstanding
             FROM student_financial_profiles") ?? [];

        $attendance = $this->row($db,
            "SELECT ROUND(AVG(attendance_rate),1) avg_rate,
                    COALESCE(SUM(CASE WHEN attendance_rate < 75 THEN 1 ELSE 0 END),0) below_75
             FROM student_attendance_profiles") ?? [];

        $byProgram = $this->rows($db,
            "SELECT COALESCE(NULLIF(program,''),'Unassigned') program, COUNT(*) count
             FROM students GROUP BY COALESCE(NULLIF(program,''),'Unassigned')
             ORDER BY count DESC LIMIT 12");

        $byLevel = $this->rows($db,
            "SELECT COALESCE(NULLIF(current_year,''),'Unspecified') level, COUNT(*) count
             FROM students GROUP BY COALESCE(NULLIF(current_year,''),'Unspecified')
             ORDER BY level ASC LIMIT 12");

        $recent = $this->rows($db,
            "SELECT id, full_name, student_number, index_number, program, current_year, gender, status, created_at
             FROM students ORDER BY id DESC LIMIT 8");

        $pending = $this->rows($db,
            "SELECT id, first_name, middle_name, last_name, student_number, program, level, intake_year, intake_period, phone, email, status, created_at
             FROM pending_students ORDER BY id DESC LIMIT 8");

        Response::success([
            'summary' => [
                'students'         => (int) ($students['total'] ?? 0),
                'activeStudents'   => (int) ($students['active'] ?? 0),
                'male'             => (int) ($students['male'] ?? 0),
                'female'           => (int) ($students['female'] ?? 0),
                'programs'         => $programs,
                'courses'          => $courses,
                'pendingAdmissions'=> $pendingAdmissions,
                'applicants'       => $applicants,
                'openCases'        => $openCases,
                'billed'           => (float) ($fees['billed'] ?? 0),
                'collected'        => (float) ($fees['paid'] ?? 0),
                'outstanding'      => (float) ($fees['outstanding'] ?? 0),
                'avgAttendance'    => (float) ($attendance['avg_rate'] ?? 0),
                'belowAttendance'  => (int) ($attendance['below_75'] ?? 0),
            ],
            'byProgram' => array_map(static fn ($r) => ['program' => (string) $r['program'], 'count' => (int) $r['count']], $byProgram),
            'byLevel'   => array_map(static fn ($r) => ['level' => (string) $r['level'], 'count' => (int) $r['count']], $byLevel),
            'recent'    => $this->normaliseMoney($recent, []),
            'pending'   => $pending,
            'generatedAt' => date('c'),
        ], 'Registrar overview loaded');
    }

    public function students(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $page    = $this->page();
        $per     = $this->perPage();
        $offset  = ($page - 1) * $per;
        $q       = trim((string) ($_GET['q'] ?? ''));
        $program = trim((string) ($_GET['program'] ?? ''));
        $status  = trim((string) ($_GET['status'] ?? ''));
        $gender  = trim((string) ($_GET['gender'] ?? ''));

        $where = [];
        $types = '';
        $params = [];
        if ($q !== '') {
            $where[] = '(full_name LIKE ? OR student_number LIKE ? OR index_number LIKE ? OR registration_number LIKE ? OR email LIKE ? OR phone LIKE ?)';
            $like = '%' . $q . '%';
            $types .= 'ssssss';
            array_push($params, $like, $like, $like, $like, $like, $like);
        }
        if ($program !== '') {
            $where[] = 'program = ?';
            $types .= 's';
            $params[] = $program;
        }
        if ($status !== '') {
            $where[] = 'status = ?';
            $types .= 's';
            $params[] = $status;
        }
        if ($gender !== '') {
            $where[] = 'gender = ?';
            $types .= 's';
            $params[] = $gender;
        }
        $clause = $where ? ('WHERE ' . implode(' AND ', $where)) : '';

        $total = $this->scalarParam($db, "SELECT COUNT(*) c FROM students $clause", $types, $params);

        $summary = $this->rowParam($db,
            "SELECT COUNT(*) total,
                    COALESCE(SUM(CASE WHEN LOWER(COALESCE(status,'')) IN ('active','enrolled','registered','continuing') THEN 1 ELSE 0 END),0) active
             FROM students $clause",
            $types, $params) ?? [];

        $rows = $this->rowsParam($db,
            "SELECT id, student_number, registration_number, index_number,
                    full_name, first_name, surname, gender, phone, email,
                    program, current_year, level, status, registration_status, created_at
             FROM students
             $clause
             ORDER BY full_name ASC, id ASC
             LIMIT $per OFFSET $offset",
            $types, $params);

        $programOptions = $this->rows($db,
            "SELECT DISTINCT program FROM students WHERE program IS NOT NULL AND program <> '' ORDER BY program ASC");

        Response::success([
            'summary' => [
                'total'  => (int) ($summary['total'] ?? 0),
                'active' => (int) ($summary['active'] ?? 0),
            ],
            'programs' => array_map(static fn ($r) => (string) $r['program'], $programOptions),
            'page' => [
                'rows'    => $rows,
                'total'   => $total,
                'page'    => $page,
                'perPage' => $per,
                'pages'   => max(1, (int) ceil($total / $per)),
            ],
        ], 'Students loaded');
    }

    public function student(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $id = (int) ($_GET['id'] ?? 0);
        if ($id <= 0) Response::error('A valid student id is required.', 422);

        $student = $this->rowParam($db,
            "SELECT id, student_number, registration_number, index_number, national_student_id_number,
                    first_name, surname, other_name, full_name, email, phone, mobile_number,
                    program, course, current_year, year_of_study, level, set_name, current_semester,
                    intake_date, date_of_birth, gender, nationality, address, district,
                    emergency_contact_name, emergency_contact_phone, emergency_contact_email,
                    sponsor, marital_status, religion, student_category,
                    guardian_name, guardian_phone, guardian_email, profile_picture, passport_photo,
                    status, registration_status, academic_year, intake_year, intake_period,
                    admission_date, class_name, stream, notes, created_at, updated_at
             FROM students WHERE id = ? LIMIT 1", 'i', [$id]);
        if (!$student) Response::notFound('Student not found.');

        $profile = $this->rowParam($db,
            "SELECT academic_year, semester, status, gpa, cumulative_gpa, total_credits, earned_credits,
                    academic_standing, advisor_name, advisor_email, current_program, current_year, current_semester, remarks
             FROM student_academic_profiles WHERE student_id = ? LIMIT 1", 'i', [$id]);

        $records = $this->rowsParam($db,
            "SELECT id, semester, academic_year, subject, course_code, grade, marks, credits, gpa, cgpa, remarks, created_at
             FROM student_academic_records WHERE student_id = ?
             ORDER BY academic_year DESC, semester DESC, id DESC LIMIT 100", 'i', [$id]);

        $registrations = $this->rowsParam($db,
            "SELECT scr.id, scr.course_id, scr.academic_year, scr.semester, scr.registration_date, scr.status,
                    COALESCE(c.course_code,'') course_code, COALESCE(c.course_name,'') course_name, c.credit_hours
             FROM student_course_registrations scr
             LEFT JOIN course_catalog c ON c.id = scr.course_id
             WHERE scr.student_id = ?
             ORDER BY scr.id DESC LIMIT 100", 'i', [$id]);

        $attendance = $this->rowsParam($db,
            "SELECT id, academic_year, semester, total_days, days_present, days_absent, days_excused, attendance_rate
             FROM student_attendance_profiles WHERE student_id = ?
             ORDER BY id DESC LIMIT 20", 'i', [$id]);

        $finance = $this->rowParam($db,
            "SELECT total_fees, total_paid, balance, scholarship_amount, fee_status, last_payment_date, next_due_date, academic_year, semester, status
             FROM student_financial_profiles WHERE student_id = ? LIMIT 1", 'i', [$id]);

        $medical = $this->rowParam($db,
            "SELECT blood_group, height_cm, weight_kg, medical_conditions, allergies, medications, emergency_medical_notes,
                    disability, insurance_provider, insurance_number, last_checkup_date
             FROM student_medical_profiles WHERE student_id = ? LIMIT 1", 'i', [$id]);

        $library = $this->rowParam($db,
            "SELECT library_card_number, total_borrowed, currently_borrowed, overdue_books, fines_amount, status
             FROM student_library_profiles WHERE student_id = ? LIMIT 1", 'i', [$id]);

        $discipline = $this->rowsParam($db,
            "SELECT id, case_type, incident_date, incident_type, description, severity, action_taken, notes, action_date, closed_date, status, created_at
             FROM student_discipline WHERE student_id = ?
             ORDER BY incident_date DESC, id DESC LIMIT 50", 'i', [$id]);

        Response::success([
            'student'       => $this->normaliseMoney($student, ['balance']),
            'profile'       => $profile,
            'records'       => $records,
            'registrations' => $registrations,
            'attendance'    => $attendance,
            'finance'       => $finance ? $this->normaliseMoney([$finance], ['total_fees','total_paid','balance','scholarship_amount'])[0] : null,
            'medical'       => $medical,
            'library'       => $library ? $this->normaliseMoney([$library], ['fines_amount'])[0] : null,
            'discipline'    => $discipline,
        ], 'Student record loaded');
    }

    public function admissions(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $pending = $this->rows($db,
            "SELECT id, first_name, middle_name, last_name, student_number, program, level, intake_year, intake_period,
                    phone, email, date_of_birth, submitted_by, status, rejection_reason, created_at
             FROM pending_students ORDER BY id DESC LIMIT 200");

        $counts = $this->row($db,
            "SELECT COUNT(*) total,
                    COALESCE(SUM(CASE WHEN LOWER(COALESCE(status,'')) NOT IN ('approved','rejected') THEN 1 ELSE 0 END),0) open_cases,
                    COALESCE(SUM(CASE WHEN LOWER(COALESCE(status,'')) = 'approved' THEN 1 ELSE 0 END),0) approved,
                    COALESCE(SUM(CASE WHEN LOWER(COALESCE(status,'')) = 'rejected' THEN 1 ELSE 0 END),0) rejected
             FROM pending_students") ?? [];

        $applicants = $this->scalar($db, "SELECT COUNT(*) c FROM applicants");
        $applications = $this->scalar($db, "SELECT COUNT(*) c FROM student_applications");

        Response::success([
            'summary' => [
                'pending'    => (int) ($counts['total'] ?? 0),
                'open'       => (int) ($counts['open_cases'] ?? 0),
                'approved'   => (int) ($counts['approved'] ?? 0),
                'rejected'   => (int) ($counts['rejected'] ?? 0),
                'applicants' => $applicants,
                'applications' => $applications,
            ],
            'pending' => $pending,
        ], 'Admissions loaded');
    }

    public function programs(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $rows = $this->rows($db,
            "SELECT id, program_code, program_name, program_type, department, duration_years, total_fee, status, created_at
             FROM academic_programs ORDER BY program_name ASC LIMIT 500");

        $byType = [];
        foreach ($rows as $r) {
            $byType[(string) ($r['program_type'] ?: 'Other')][] = $r;
        }

        Response::success([
            'programs' => $this->normaliseMoney($rows, ['total_fee']),
            'byType'   => array_map(fn ($items) => $this->normaliseMoney($items, ['total_fee']), $byType),
            'summary'  => ['programs' => count($rows), 'types' => count($byType)],
        ], 'Programs loaded');
    }

    public function courses(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $page   = $this->page();
        $per    = $this->perPage();
        $offset = ($page - 1) * $per;
        $q      = trim((string) ($_GET['q'] ?? ''));
        $program = trim((string) ($_GET['program'] ?? ''));
        $level  = trim((string) ($_GET['level'] ?? ''));

        $where = [];
        $types = '';
        $params = [];
        if ($q !== '') {
            $where[] = '(course_code LIKE ? OR course_name LIKE ?)';
            $like = '%' . $q . '%';
            $types .= 'ss';
            array_push($params, $like, $like);
        }
        if ($program !== '') {
            $where[] = 'program = ?';
            $types .= 's';
            $params[] = $program;
        }
        if ($level !== '') {
            $where[] = 'level = ?';
            $types .= 's';
            $params[] = $level;
        }
        $clause = $where ? ('WHERE ' . implode(' AND ', $where)) : '';

        $total = $this->scalarParam($db, "SELECT COUNT(*) c FROM course_catalog $clause", $types, $params);

        $rows = $this->rowsParam($db,
            "SELECT id, course_code, course_name, program, level, semester, credit_hours, is_compulsory, status
             FROM course_catalog
             $clause
             ORDER BY course_code ASC, id ASC
             LIMIT $per OFFSET $offset",
            $types, $params);

        $programs = $this->rows($db,
            "SELECT DISTINCT program FROM course_catalog WHERE program IS NOT NULL AND program <> '' ORDER BY program ASC");

        Response::success([
            'programs' => array_map(static fn ($r) => (string) $r['program'], $programs),
            'page' => [
                'rows'    => $rows,
                'total'   => $total,
                'page'    => $page,
                'perPage' => $per,
                'pages'   => max(1, (int) ceil($total / $per)),
            ],
        ], 'Courses loaded');
    }

    public function results(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $page   = $this->page();
        $per    = $this->perPage();
        $offset = ($page - 1) * $per;
        $q      = trim((string) ($_GET['q'] ?? ''));

        $where = [];
        $types = '';
        $params = [];
        if ($q !== '') {
            $where[] = '(s.full_name LIKE ? OR s.student_number LIKE ? OR e.name LIKE ? OR er.grade LIKE ?)';
            $like = '%' . $q . '%';
            $types .= 'ssss';
            array_push($params, $like, $like, $like, $like);
        }
        $clause = $where ? ('WHERE ' . implode(' AND ', $where)) : '';

        $total = $this->scalarParam($db,
            "SELECT COUNT(*) c FROM exam_results er
             LEFT JOIN students s ON s.id = er.student_id
             LEFT JOIN exams e ON e.id = er.exam_id $clause",
            $types, $params);

        $summary = $this->rowParam($db,
            "SELECT COUNT(*) results, COALESCE(AVG(er.marks_obtained),0) avg_mark
             FROM exam_results er
             LEFT JOIN students s ON s.id = er.student_id
             LEFT JOIN exams e ON e.id = er.exam_id $clause",
            $types, $params) ?? [];

        $rows = $this->rowsParam($db,
            "SELECT er.id, er.student_id, er.marks_obtained, er.grade, er.remarks, er.created_at,
                    COALESCE(e.name,'') exam_name, COALESCE(e.type,'') exam_type, e.date exam_date,
                    COALESCE(e.academic_year,'') academic_year, COALESCE(e.term,'') term,
                    COALESCE(s.full_name,'') student_name, COALESCE(s.student_number,'') student_number,
                    COALESCE(s.program,'') program
             FROM exam_results er
             LEFT JOIN students s ON s.id = er.student_id
             LEFT JOIN exams e ON e.id = er.exam_id
             $clause
             ORDER BY er.id DESC
             LIMIT $per OFFSET $offset",
            $types, $params);

        Response::success([
            'summary' => [
                'results' => (int) ($summary['results'] ?? 0),
                'avgMark' => (float) ($summary['avg_mark'] ?? 0),
            ],
            'page' => [
                'rows'    => $rows,
                'total'   => $total,
                'page'    => $page,
                'perPage' => $per,
                'pages'   => max(1, (int) ceil($total / $per)),
            ],
        ], 'Results loaded');
    }

    public function attendance(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $page   = $this->page();
        $per    = $this->perPage();
        $offset = ($page - 1) * $per;
        $q      = trim((string) ($_GET['q'] ?? ''));

        $where = [];
        $types = '';
        $params = [];
        if ($q !== '') {
            $where[] = '(s.full_name LIKE ? OR s.student_number LIKE ? OR s.program LIKE ?)';
            $like = '%' . $q . '%';
            $types .= 'sss';
            array_push($params, $like, $like, $like);
        }
        $clause = $where ? ('WHERE ' . implode(' AND ', $where)) : '';

        $total = $this->scalarParam($db,
            "SELECT COUNT(*) c FROM student_attendance_profiles sap
             LEFT JOIN students s ON s.id = sap.student_id $clause",
            $types, $params);

        $summary = $this->rowParam($db,
            "SELECT ROUND(AVG(attendance_rate),1) avg_rate,
                    COALESCE(SUM(CASE WHEN attendance_rate < 75 THEN 1 ELSE 0 END),0) below_75,
                    COALESCE(SUM(days_present),0) present, COALESCE(SUM(days_absent),0) absent
             FROM student_attendance_profiles sap
             LEFT JOIN students s ON s.id = sap.student_id $clause",
            $types, $params) ?? [];

        $rows = $this->rowsParam($db,
            "SELECT sap.id, sap.student_id, sap.academic_year, sap.semester,
                    sap.total_days, sap.days_present, sap.days_absent, sap.days_excused, sap.attendance_rate,
                    COALESCE(s.full_name,'') student_name, COALESCE(s.student_number,'') student_number,
                    COALESCE(s.program,'') program
             FROM student_attendance_profiles sap
             LEFT JOIN students s ON s.id = sap.student_id
             $clause
             ORDER BY sap.attendance_rate ASC, sap.id ASC
             LIMIT $per OFFSET $offset",
            $types, $params);

        Response::success([
            'summary' => [
                'avgRate'  => (float) ($summary['avg_rate'] ?? 0),
                'below75'  => (int) ($summary['below_75'] ?? 0),
                'present'  => (int) ($summary['present'] ?? 0),
                'absent'   => (int) ($summary['absent'] ?? 0),
            ],
            'page' => [
                'rows'    => $rows,
                'total'   => $total,
                'page'    => $page,
                'perPage' => $per,
                'pages'   => max(1, (int) ceil($total / $per)),
            ],
        ], 'Attendance loaded');
    }

    public function discipline(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $rows = $this->rows($db,
            "SELECT sd.id, sd.student_id, sd.case_type, sd.incident_date, sd.incident_type,
                    sd.description, sd.severity, sd.action_taken, sd.notes, sd.action_date, sd.closed_date, sd.status, sd.created_at,
                    COALESCE(s.full_name,'') student_name, COALESCE(s.student_number,'') student_number,
                    COALESCE(s.program,'') program
             FROM student_discipline sd
             LEFT JOIN students s ON s.id = sd.student_id
             ORDER BY sd.incident_date DESC, sd.id DESC LIMIT 300");

        $open = 0;
        foreach ($rows as $r) {
            if (!in_array(strtolower((string) $r['status']), ['resolved', 'closed'], true)) $open++;
        }

        Response::success([
            'cases'   => $rows,
            'summary' => ['cases' => count($rows), 'open' => $open],
        ], 'Discipline cases loaded');
    }

    public function calendar(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $intakes = $this->rows($db,
            "SELECT id, intake_name, intake_month, intake_year, application_start, application_deadline, status, created_at
             FROM intakes ORDER BY intake_year DESC, intake_month DESC LIMIT 50");

        $semesters = $this->rows($db,
            "SELECT id, academic_year, semester_name, start_date, end_date, is_current, status
             FROM semesters ORDER BY academic_year DESC, id DESC LIMIT 50");

        $calendar = $this->rows($db,
            "SELECT id, academic_year, start_date, end_date, is_current, status
             FROM academic_calendar ORDER BY academic_year DESC, id DESC LIMIT 50");

        Response::success([
            'intakes'   => $intakes,
            'semesters' => $semesters,
            'calendar'  => $calendar,
            'summary'   => ['intakes' => count($intakes), 'semesters' => count($semesters)],
        ], 'Academic calendar loaded');
    }

    public function settings(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $rows = $this->rows($db,
            "SELECT id, setting_key, setting_value, setting_group, description, updated_by, updated_at
             FROM registrar_settings ORDER BY setting_group ASC, setting_key ASC LIMIT 200");

        $groups = [];
        foreach ($rows as $r) {
            $groups[(string) ($r['setting_group'] ?: 'General')][] = $r;
        }

        Response::success([
            'settings' => $rows,
            'groups'   => $groups,
            'summary'  => ['settings' => count($rows), 'groups' => count($groups)],
        ], 'Registrar settings loaded');
    }

    /* ------------------------------------------------------------------ */
    /* Write endpoints                                                    */
    /* ------------------------------------------------------------------ */

    public function update_student(): void
    {
        $db = $this->guard();
        $this->requirePost();
        $in = $this->readInput();

        $id = (int) ($in['id'] ?? 0);
        if ($id <= 0) Response::error('A valid student id is required.', 422);

        $exists = $this->scalarParam($db, "SELECT COUNT(*) c FROM students WHERE id = ?", 'i', [$id]);
        if ($exists <= 0) Response::notFound('Student not found.');

        $allowed = [
            'email' => 's', 'phone' => 's', 'mobile_number' => 's', 'address' => 's', 'district' => 's',
            'guardian_name' => 's', 'guardian_phone' => 's', 'guardian_email' => 's',
            'status' => 's', 'program' => 's', 'current_year' => 's', 'current_semester' => 's',
            'class_name' => 's', 'stream' => 's', 'notes' => 's', 'registration_status' => 's',
        ];

        $sets = [];
        $types = '';
        $params = [];
        foreach ($allowed as $field => $type) {
            if (!array_key_exists($field, $in)) continue;
            $value = $in[$field];
            $value = is_string($value) ? trim($value) : $value;
            if ($field === 'email' && $value !== '' && !filter_var($value, FILTER_VALIDATE_EMAIL)) {
                Response::error('The email address is not valid.', 422);
            }
            if ($field === 'guardian_email' && $value !== '' && !filter_var($value, FILTER_VALIDATE_EMAIL)) {
                Response::error('The guardian email address is not valid.', 422);
            }
            $sets[] = "$field = ?";
            $types .= $type;
            $params[] = $value;
        }

        if (!$sets) Response::error('No editable fields were provided.', 422);

        $types .= 'i';
        $params[] = $id;
        $sql = "UPDATE students SET " . implode(', ', $sets) . " WHERE id = ?";
        $stmt = $db->prepare($sql);
        if (!$stmt) Response::error('Unable to update the student record.', 500);
        $bind = [$types];
        foreach ($params as $i => $_) { $bind[] = &$params[$i]; }
        $stmt->bind_param(...$bind);
        $stmt->execute();
        $stmt->close();

        $student = $this->rowParam($db,
            "SELECT id, student_number, full_name, email, phone, program, current_year, current_semester, status, registration_status, updated_at
             FROM students WHERE id = ? LIMIT 1", 'i', [$id]);

        Response::success(['student' => $student], 'Student record updated');
    }

    public function record_discipline(): void
    {
        $db = $this->guard();
        $this->requirePost();
        $in = $this->readInput();

        $studentId   = (int) ($in['student_id'] ?? 0);
        $incidentType = trim((string) ($in['incident_type'] ?? ''));
        $caseType    = trim((string) ($in['case_type'] ?? 'Disciplinary'));
        $description = trim((string) ($in['description'] ?? ''));
        $severity    = trim((string) ($in['severity'] ?? 'Minor'));
        $actionTaken = trim((string) ($in['action_taken'] ?? ''));
        $incidentDate = $this->validDate((string) ($in['incident_date'] ?? '')) ?? date('Y-m-d');
        $status      = trim((string) ($in['status'] ?? 'Open'));

        if ($studentId <= 0) Response::error('A valid student is required.', 422);
        if ($incidentType === '') Response::error('An incident type is required.', 422);
        if ($description === '') Response::error('A description is required.', 422);

        $exists = $this->scalarParam($db, "SELECT COUNT(*) c FROM students WHERE id = ?", 'i', [$studentId]);
        if ($exists <= 0) Response::notFound('Student not found.');

        $reportedBy = (string) ((int) ($this->auth->getUserId() ?? 0));

        $stmt = $db->prepare(
            "INSERT INTO student_discipline
                (student_id, case_type, incident_date, incident_type, description, severity, action_taken, action_date, reported_by, status, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())"
        );
        if (!$stmt) Response::error('Unable to prepare the discipline record.', 500);
        $stmt->bind_param('isssssssss', $studentId, $caseType, $incidentDate, $incidentType, $description, $severity, $actionTaken, $incidentDate, $reportedBy, $status);
        $stmt->execute();
        $newId = $stmt->insert_id;
        $stmt->close();

        Response::created([
            'case' => [
                'id' => (int) $newId,
                'student_id' => $studentId,
                'incident_type' => $incidentType,
                'severity' => $severity,
                'status' => $status,
                'incident_date' => $incidentDate,
            ],
        ], 'Discipline case recorded');
    }

    /* ------------------------------------------------------------------ */
    /* Guards + helpers                                                   */
    /* ------------------------------------------------------------------ */

    private function guard(): mysqli
    {
        $this->auth->requireAuth();

        $role = strtolower((string) ($_SESSION['role'] ?? ''));
        $allowed = [
            'registrar', 'admission', 'academic', 'director general', 'ceo', 'director',
            'secretary', 'ict', 'computer', 'administrator', 'admin',
        ];
        $ok = false;
        foreach ($allowed as $needle) {
            if ($needle !== '' && strpos($role, $needle) !== false) {
                $ok = true;
                break;
            }
        }
        if (!$ok) {
            Response::forbidden('This registrar workspace is restricted to authorised academic offices.');
        }

        $db = getSystemConnection();
        if (!$db instanceof mysqli) {
            Response::error('Student records are temporarily unavailable.', 503);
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

    /** Cast the given money columns to floats so the UI always gets numbers. */
    private function normaliseMoney(array $rows, string|array $columns): array
    {
        $cols = is_array($columns) ? $columns : [$columns];
        foreach ($rows as &$row) {
            foreach ($cols as $col) {
                if (array_key_exists($col, $row)) {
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
            foreach ($params as $i => $_) {
                $bind[] = &$params[$i];
            }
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
            foreach ($params as $i => $_) {
                $bind[] = &$params[$i];
            }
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
