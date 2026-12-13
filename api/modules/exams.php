<?php
/**
 * Examinations & Results API module.
 *
 * Route (via the canonical router):
 *   GET  /api/exams/overview
 *   GET  /api/exams/exams?q=&type=&status=&term=&year=&page=&per_page=
 *   GET  /api/exams/exam_detail?id=
 *   GET  /api/exams/results?exam_id=&grade=&q=&page=&per_page=
 *   GET  /api/exams/grades
 *   GET  /api/exams/schedules
 *   GET  /api/exams/publications
 *   POST /api/exams/create_exam
 *   POST /api/exams/enter_result
 *   POST /api/exams/schedule_exam
 *   POST /api/exams/publish_results
 *
 * Reads are live against the existing system database. Writes only insert new
 * rows — nothing is dropped, truncated or reset.
 */
class Api_Exams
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

        $exams = $this->row($db,
            "SELECT COUNT(*) total,
                    SUM(CASE WHEN status='completed' THEN 1 ELSE 0 END) completed,
                    SUM(CASE WHEN status='scheduled' THEN 1 ELSE 0 END) scheduled
             FROM exams") ?? [];

        $results = $this->row($db,
            "SELECT COUNT(*) results,
                    COALESCE(AVG(marks_obtained),0) avg_mark,
                    SUM(CASE WHEN remarks='Pass' THEN 1 ELSE 0 END) passed,
                    SUM(CASE WHEN remarks='Fail' THEN 1 ELSE 0 END) failed,
                    SUM(CASE WHEN remarks IS NULL OR remarks='' THEN 1 ELSE 0 END) pending
             FROM exam_results") ?? [];

        $grades = $this->rows($db,
            "SELECT grade, COUNT(*) count
             FROM exam_results
             WHERE grade IS NOT NULL AND grade <> ''
             GROUP BY grade ORDER BY count DESC");

        $byType = $this->rows($db,
            "SELECT COALESCE(NULLIF(type,''),'Unspecified') type, COUNT(*) count
             FROM exams GROUP BY COALESCE(NULLIF(type,''),'Unspecified') ORDER BY count DESC");

        $byTerm = $this->rows($db,
            "SELECT academic_year, term, COUNT(*) count
             FROM exams GROUP BY academic_year, term ORDER BY count DESC");

        $recent = $this->rows($db,
            "SELECT id, name, type, date, total_marks, passing_marks, term, academic_year, status
             FROM exams ORDER BY date DESC, id DESC LIMIT 8");

        Response::success([
            'summary' => [
                'total'      => (int) ($exams['total'] ?? 0),
                'completed'  => (int) ($exams['completed'] ?? 0),
                'scheduled'  => (int) ($exams['scheduled'] ?? 0),
                'results'    => (int) ($results['results'] ?? 0),
                'avgMark'    => (float) ($results['avg_mark'] ?? 0),
                'passed'     => (int) ($results['passed'] ?? 0),
                'failed'     => (int) ($results['failed'] ?? 0),
                'pending'    => (int) ($results['pending'] ?? 0),
                'gradeScales'=> $this->scalar($db, "SELECT COUNT(*) FROM grade_scales WHERE status='Active'"),
                'schedules'  => $this->scalar($db, "SELECT COUNT(*) FROM exam_schedules"),
                'publications' => $this->scalar($db, "SELECT COUNT(*) FROM result_publications"),
            ],
            'grades' => array_map(function ($r) {
                return ['grade' => $r['grade'], 'count' => (int) $r['count']];
            }, $grades),
            'byType' => array_map(function ($r) {
                return ['type' => $r['type'], 'count' => (int) $r['count']];
            }, $byType),
            'byTerm' => array_map(function ($r) {
                return ['academic_year' => $r['academic_year'], 'term' => $r['term'], 'count' => (int) $r['count']];
            }, $byTerm),
            'recent' => $recent,
            'generatedAt' => date('c'),
        ], 'Examinations overview loaded');
    }

    public function exams(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $page = $this->page();
        $per  = $this->perPage();
        $offset = ($page - 1) * $per;

        $q = trim((string) ($_GET['q'] ?? ''));
        $type = trim((string) ($_GET['type'] ?? ''));
        $status = trim((string) ($_GET['status'] ?? ''));
        $term = trim((string) ($_GET['term'] ?? ''));
        $year = trim((string) ($_GET['year'] ?? ''));

        $where = ['1=1'];
        $types = '';
        $params = [];
        if ($q !== '') { $where[] = 'name LIKE ?'; $types .= 's'; $params[] = '%' . $q . '%'; }
        if ($type !== '') { $where[] = 'type = ?'; $types .= 's'; $params[] = $type; }
        if ($status !== '') { $where[] = 'status = ?'; $types .= 's'; $params[] = $status; }
        if ($term !== '') { $where[] = 'term = ?'; $types .= 's'; $params[] = $term; }
        if ($year !== '') { $where[] = 'academic_year = ?'; $types .= 's'; $params[] = $year; }
        $whereSql = implode(' AND ', $where);

        $total = $this->scalarParam($db, "SELECT COUNT(*) FROM exams WHERE $whereSql", $types, $params);

        $listParams = $params;
        $listParams[] = $per;
        $listParams[] = $offset;
        $listTypes = $types . 'ii';

        $items = $this->rowsParam($db,
            "SELECT id, name, type, subject_id, class_id, date, duration,
                    total_marks, passing_marks, term, academic_year, status
             FROM exams
             WHERE $whereSql
             ORDER BY date DESC, id DESC
             LIMIT ? OFFSET ?", $listTypes, $listParams);

        $typesList = $this->rows($db, "SELECT DISTINCT type FROM exams WHERE type IS NOT NULL AND type <> '' ORDER BY type");
        $terms = $this->rows($db, "SELECT DISTINCT term FROM exams WHERE term IS NOT NULL AND term <> '' ORDER BY term");
        $years = $this->rows($db, "SELECT DISTINCT academic_year FROM exams WHERE academic_year IS NOT NULL AND academic_year <> '' ORDER BY academic_year DESC");

        Response::success([
            'items'   => $items,
            'total'   => $total,
            'page'    => $page,
            'perPage' => $per,
            'pages'   => (int) ceil($total / $per),
            'filters' => [
                'types' => array_map(function ($r) { return $r['type']; }, $typesList),
                'terms' => array_map(function ($r) { return $r['term']; }, $terms),
                'years' => array_map(function ($r) { return $r['academic_year']; }, $years),
            ],
        ], 'Exams loaded');
    }

    public function exam_detail(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $id = (int) ($_GET['id'] ?? 0);
        if ($id <= 0) {
            Response::error('A valid exam id is required.', 422);
        }

        $exam = $this->rowParam($db,
            "SELECT id, name, type, subject_id, class_id, date, duration,
                    total_marks, passing_marks, term, academic_year, status
             FROM exams WHERE id = ? LIMIT 1", 'i', [$id]);
        if (!$exam) {
            Response::error('Exam not found.', 404);
        }

        $results = $this->rowsParam($db,
            "SELECT id, student_id, marks_obtained, grade, remarks, created_at
             FROM exam_results WHERE exam_id = ? ORDER BY marks_obtained DESC", 'i', [$id]);

        $summary = $this->rowParam($db,
            "SELECT COUNT(*) total, COALESCE(AVG(marks_obtained),0) avg_mark,
                    SUM(CASE WHEN remarks='Pass' THEN 1 ELSE 0 END) passed,
                    SUM(CASE WHEN remarks='Fail' THEN 1 ELSE 0 END) failed
             FROM exam_results WHERE exam_id = ?", 'i', [$id]) ?? [];

        $schedules = $this->rowsParam($db,
            "SELECT id, exam_id, date, start_time, end_time, room, invigilator_id
             FROM exam_schedules WHERE exam_id = ? ORDER BY date", 'i', [$id]);

        Response::success([
            'exam'    => $exam,
            'results' => $results,
            'summary' => [
                'total'   => (int) ($summary['total'] ?? 0),
                'avgMark' => (float) ($summary['avg_mark'] ?? 0),
                'passed'  => (int) ($summary['passed'] ?? 0),
                'failed'  => (int) ($summary['failed'] ?? 0),
            ],
            'schedules' => $schedules,
        ], 'Exam record loaded');
    }

    public function results(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $page = $this->page();
        $per  = $this->perPage();
        $offset = ($page - 1) * $per;

        $examId = (int) ($_GET['exam_id'] ?? 0);
        $grade = trim((string) ($_GET['grade'] ?? ''));
        $q = trim((string) ($_GET['q'] ?? ''));

        $where = ['1=1'];
        $types = '';
        $params = [];
        if ($examId > 0) { $where[] = 'r.exam_id = ?'; $types .= 'i'; $params[] = $examId; }
        if ($grade !== '') { $where[] = 'r.grade = ?'; $types .= 's'; $params[] = $grade; }
        if ($q !== '') {
            $where[] = '(e.name LIKE ? OR CAST(r.student_id AS CHAR) = ?)';
            $types .= 'ss';
            array_push($params, '%' . $q . '%', $q);
        }
        $whereSql = implode(' AND ', $where);

        $total = $this->scalarParam($db,
            "SELECT COUNT(*) FROM exam_results r LEFT JOIN exams e ON e.id = r.exam_id WHERE $whereSql",
            $types, $params);

        $listParams = $params;
        $listParams[] = $per;
        $listParams[] = $offset;
        $listTypes = $types . 'ii';

        $rows = $this->rowsParam($db,
            "SELECT r.id, r.exam_id,
                    COALESCE(e.name,'') exam_name, e.type exam_type,
                    e.academic_year, e.term,
                    r.student_id, r.marks_obtained, r.grade, r.remarks, r.created_at
             FROM exam_results r
             LEFT JOIN exams e ON e.id = r.exam_id
             WHERE $whereSql
             ORDER BY r.id DESC
             LIMIT ? OFFSET ?", $listTypes, $listParams);

        $grades = $this->rows($db,
            "SELECT DISTINCT grade FROM exam_results WHERE grade IS NOT NULL AND grade <> '' ORDER BY grade");
        $examOptions = $this->rows($db,
            "SELECT id, name FROM exams ORDER BY name ASC");

        Response::success([
            'items'   => array_map(function ($r) {
                $r['marks_obtained'] = $r['marks_obtained'] === null ? null : (float) $r['marks_obtained'];
                return $r;
            }, $rows),
            'total'   => $total,
            'page'    => $page,
            'perPage' => $per,
            'pages'   => (int) ceil($total / $per),
            'filters' => [
                'grades' => array_map(function ($r) { return $r['grade']; }, $grades),
                'exams'  => $examOptions,
            ],
        ], 'Results loaded');
    }

    public function grades(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $scales = $this->rows($db,
            "SELECT id, grade_letter, grade_point, min_percentage, max_percentage, status
             FROM grade_scales ORDER BY grade_point DESC");

        Response::success([
            'scales' => array_map(function ($r) {
                return [
                    'id' => (int) $r['id'],
                    'grade_letter' => $r['grade_letter'],
                    'grade_point' => (float) $r['grade_point'],
                    'min_percentage' => (float) $r['min_percentage'],
                    'max_percentage' => (float) $r['max_percentage'],
                    'status' => $r['status'],
                ];
            }, $scales),
        ], 'Grade scales loaded');
    }

    public function schedules(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $rows = $this->rows($db,
            "SELECT s.id, s.exam_id, e.name exam_name, e.type exam_type,
                    s.date, s.start_time, s.end_time, s.room, s.invigilator_id
             FROM exam_schedules s
             LEFT JOIN exams e ON e.id = s.exam_id
             ORDER BY s.date ASC, s.start_time ASC LIMIT 100");

        Response::success(['items' => $rows], 'Exam schedules loaded');
    }

    public function publications(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $rows = $this->rows($db,
            "SELECT id, academic_year, semester, published_by, published_at, status
             FROM result_publications ORDER BY id DESC LIMIT 100");

        Response::success(['items' => $rows], 'Result publications loaded');
    }

    /* ------------------------------------------------------------------ */
    /* Write endpoints                                                    */
    /* ------------------------------------------------------------------ */

    public function create_exam(): void
    {
        $db = $this->guard();
        $this->requirePost();
        $input = $this->readInput();

        $name = trim((string) ($input['name'] ?? ''));
        $type = trim((string) ($input['type'] ?? 'CAT'));
        $date = $this->validDate((string) ($input['date'] ?? ''));
        $duration = (int) ($input['duration'] ?? 0);
        $totalMarks = (int) ($input['total_marks'] ?? 0);
        $passingMarks = (int) ($input['passing_marks'] ?? 0);
        $term = trim((string) ($input['term'] ?? ''));
        $year = trim((string) ($input['academic_year'] ?? ''));
        $status = trim((string) ($input['status'] ?? 'scheduled'));

        if ($name === '') {
            Response::error('An exam name is required.', 422);
        }
        if ($totalMarks <= 0) {
            Response::error('Total marks must be greater than zero.', 422);
        }
        if ($passingMarks < 0 || $passingMarks > $totalMarks) {
            Response::error('Passing marks must be between 0 and the total marks.', 422);
        }
        $allowedStatus = ['scheduled', 'completed', 'cancelled'];
        if (!in_array($status, $allowedStatus, true)) $status = 'scheduled';
        if ($type === '') $type = 'CAT';
        if ($year === '') $year = date('Y');

        $stmt = $db->prepare(
            "INSERT INTO exams (name, type, date, duration, total_marks, passing_marks, term, academic_year, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
        if (!$stmt) {
            Response::error('Could not prepare the exam.', 500);
        }
        $stmt->bind_param('sssiissss', $name, $type, $date, $duration, $totalMarks, $passingMarks, $term, $year, $status);
        if (!$stmt->execute()) {
            $err = $stmt->error;
            $stmt->close();
            Response::error('Exam could not be created: ' . $err, 500);
        }
        $newId = $stmt->insert_id;
        $stmt->close();

        Response::success(['id' => $newId], 'Exam created');
    }

    public function enter_result(): void
    {
        $db = $this->guard();
        $this->requirePost();
        $input = $this->readInput();

        $examId = (int) ($input['exam_id'] ?? 0);
        $studentId = (int) ($input['student_id'] ?? 0);
        $marks = (float) ($input['marks_obtained'] ?? 0);
        $grade = trim((string) ($input['grade'] ?? ''));
        $remarks = trim((string) ($input['remarks'] ?? ''));

        if ($examId <= 0) {
            Response::error('A valid exam is required.', 422);
        }
        $exam = $this->rowParam($db,
            "SELECT id, total_marks, passing_marks FROM exams WHERE id = ? LIMIT 1", 'i', [$examId]);
        if (!$exam) {
            Response::error('Exam not found.', 404);
        }
        $total = (float) $exam['total_marks'];
        if ($marks < 0 || ($total > 0 && $marks > $total)) {
            Response::error('Marks must be between 0 and the exam total.', 422);
        }

        if ($grade === '' && $total > 0) {
            $percent = ($marks / $total) * 100;
            $found = $this->rowParam($db,
                "SELECT grade_letter FROM grade_scales
                 WHERE status='Active' AND ? BETWEEN min_percentage AND max_percentage
                 ORDER BY grade_point DESC LIMIT 1", 'd', [$percent]);
            if ($found) $grade = $found['grade_letter'];
        }

        if ($remarks === '') {
            $passMark = (float) $exam['passing_marks'];
            $remarks = $marks >= $passMark ? 'Pass' : 'Fail';
        }

        $stmt = $db->prepare(
            "INSERT INTO exam_results (exam_id, student_id, marks_obtained, grade, remarks)
             VALUES (?, ?, ?, ?, ?)");
        if (!$stmt) {
            Response::error('Could not prepare the result.', 500);
        }
        $stmt->bind_param('iidss', $examId, $studentId, $marks, $grade, $remarks);
        if (!$stmt->execute()) {
            $err = $stmt->error;
            $stmt->close();
            Response::error('Result could not be saved: ' . $err, 500);
        }
        $newId = $stmt->insert_id;
        $stmt->close();

        Response::success(['id' => $newId, 'grade' => $grade, 'remarks' => $remarks], 'Result recorded');
    }

    public function schedule_exam(): void
    {
        $db = $this->guard();
        $this->requirePost();
        $input = $this->readInput();

        $examId = (int) ($input['exam_id'] ?? 0);
        $date = $this->validDate((string) ($input['date'] ?? ''));
        $start = trim((string) ($input['start_time'] ?? ''));
        $end = trim((string) ($input['end_time'] ?? ''));
        $room = trim((string) ($input['room'] ?? ''));
        $invigilator = (int) ($input['invigilator_id'] ?? 0);

        if ($examId <= 0) {
            Response::error('A valid exam is required.', 422);
        }
        if ($date === null) {
            Response::error('A valid schedule date is required.', 422);
        }
        $start = $start !== '' ? $start : null;
        $end = $end !== '' ? $end : null;
        $invigilator = $invigilator > 0 ? $invigilator : 0;

        $stmt = $db->prepare(
            "INSERT INTO exam_schedules (exam_id, date, start_time, end_time, room, invigilator_id)
             VALUES (?, ?, ?, ?, ?, ?)");
        if (!$stmt) {
            Response::error('Could not prepare the schedule.', 500);
        }
        $stmt->bind_param('issssi', $examId, $date, $start, $end, $room, $invigilator);
        if (!$stmt->execute()) {
            $err = $stmt->error;
            $stmt->close();
            Response::error('Schedule could not be saved: ' . $err, 500);
        }
        $newId = $stmt->insert_id;
        $stmt->close();

        Response::success(['id' => $newId], 'Exam scheduled');
    }

    public function publish_results(): void
    {
        $db = $this->guard();
        $this->requirePost();
        $input = $this->readInput();

        $year = trim((string) ($input['academic_year'] ?? ''));
        $semester = trim((string) ($input['semester'] ?? ''));
        $status = trim((string) ($input['status'] ?? 'published'));

        if ($year === '') {
            Response::error('An academic year is required.', 422);
        }
        $allowed = ['draft', 'published', 'archived'];
        if (!in_array($status, $allowed, true)) $status = 'published';

        $stmt = $db->prepare(
            "INSERT INTO result_publications (academic_year, semester, published_by, status)
             VALUES (?, ?, ?, ?)");
        if (!$stmt) {
            Response::error('Could not prepare the publication.', 500);
        }
        $by = (int) $this->auth->getUserId();
        $stmt->bind_param('ssis', $year, $semester, $by, $status);
        if (!$stmt->execute()) {
            $err = $stmt->error;
            $stmt->close();
            Response::error('Results could not be published: ' . $err, 500);
        }
        $newId = $stmt->insert_id;
        $stmt->close();

        Response::success(['id' => $newId], 'Results published');
    }

    /* ------------------------------------------------------------------ */
    /* Helpers                                                            */
    /* ------------------------------------------------------------------ */

    private function guard(): mysqli
    {
        $this->auth->requireAuth();

        $role = strtolower((string) ($_SESSION['role'] ?? ''));
        $allowed = ['exam', 'academic', 'registrar', 'principal', 'deputy principal',
                    'director general', 'ceo', 'director', 'administrator', 'admin'];
        $ok = false;
        foreach ($allowed as $needle) {
            if ($needle !== '' && strpos($role, $needle) !== false) {
                $ok = true;
                break;
            }
        }
        if (!$ok) {
            Response::forbidden('This examinations workspace is restricted to authorised academic offices.');
        }

        $db = getSystemConnection();
        if (!$db instanceof mysqli) {
            Response::error('Examination data is temporarily unavailable.', 503);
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
