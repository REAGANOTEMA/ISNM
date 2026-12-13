<?php
/**
 * Bursar & Finance API module.
 *
 * Route (via the canonical router):
 *   GET  /api/bursar/overview
 *   GET  /api/bursar/invoices?status=&q=&page=&per_page=
 *   GET  /api/bursar/payments?method=&q=&from=&to=&page=&per_page=
 *   GET  /api/bursar/collections?days=60
 *   GET  /api/bursar/debtors?q=&page=&per_page=
 *   GET  /api/bursar/fee_structures
 *   GET  /api/bursar/payroll
 *   GET  /api/bursar/chart_accounts
 *   GET  /api/bursar/providers
 *   GET  /api/bursar/statement?invoice_id=  (or invoice_number=)
 *   POST /api/bursar/record_payment
 *   POST /api/bursar/create_invoice
 *   POST /api/bursar/create_fee_structure
 *   POST /api/bursar/create_account
 *
 * Read endpoints are fully live against the existing system database. Write
 * endpoints only insert new rows / adjust invoice balances inside a
 * transaction — nothing is dropped, truncated or reset.
 */
class Api_Bursar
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

        $inv = $this->row($db,
            "SELECT COUNT(*) invoices,
                    COALESCE(SUM(net_amount),0) billed,
                    COALESCE(SUM(amount_paid),0) collected,
                    COALESCE(SUM(balance),0) outstanding
             FROM student_invoices") ?? [];

        $debtors = $this->scalar($db, "SELECT COUNT(*) c FROM student_invoices WHERE balance > 0");
        $students = $this->scalar($db,
            "SELECT COUNT(*) c FROM students WHERE status NOT IN ('Archived','Inactive','Deleted')");
        $payments = $this->scalar($db, "SELECT COUNT(*) c FROM payments");
        $payroll = $this->row($db,
            "SELECT COUNT(*) employees, COALESCE(SUM(basic_salary),0) monthly
             FROM payroll_employees WHERE status = 'active'") ?? [];

        $monthly = $this->rows($db,
            "SELECT DATE_FORMAT(payment_date,'%Y-%m') month,
                    COALESCE(SUM(amount_received),0) total,
                    COUNT(*) count
             FROM payments
             WHERE payment_date IS NOT NULL
             GROUP BY DATE_FORMAT(payment_date,'%Y-%m')
             ORDER BY month ASC
             LIMIT 24");

        $methods = $this->rows($db,
            "SELECT COALESCE(NULLIF(payment_method,''),'Unspecified') method,
                    COALESCE(SUM(amount_received),0) total,
                    COUNT(*) count
             FROM payments
             GROUP BY COALESCE(NULLIF(payment_method,''),'Unspecified')
             ORDER BY total DESC
             LIMIT 10");

        $recent = $this->rows($db,
            "SELECT p.id, p.payment_reference, p.student_id,
                    COALESCE(s.full_name,'') student_name,
                    p.amount_received, p.payment_method, p.payment_date, p.status,
                    p.transaction_ref, p.slip_number
             FROM payments p
             LEFT JOIN students s ON s.id = p.student_id
             ORDER BY p.payment_date DESC, p.id DESC
             LIMIT 8");

        $topDebtors = $this->rows($db,
            "SELECT si.id, si.invoice_number, si.student_id,
                    COALESCE(s.full_name,'') student_name,
                    si.fee_type, si.net_amount, si.amount_paid, si.balance,
                    si.due_date, si.status
             FROM student_invoices si
             LEFT JOIN students s ON s.id = si.student_id
             WHERE si.balance > 0
             ORDER BY si.balance DESC
             LIMIT 8");

        Response::success([
            'summary' => [
                'invoices'    => (int) ($inv['invoices'] ?? 0),
                'billed'      => (float) ($inv['billed'] ?? 0),
                'collected'   => (float) ($inv['collected'] ?? 0),
                'outstanding' => (float) ($inv['outstanding'] ?? 0),
                'debtors'     => $debtors,
                'payments'    => $payments,
                'activeStudents' => $students,
                'payrollEmployees' => (int) ($payroll['employees'] ?? 0),
                'payrollMonthly'   => (float) ($payroll['monthly'] ?? 0),
            ],
            'monthly'    => $this->normaliseMoney($monthly, 'total'),
            'methods'    => $this->normaliseMoney($methods, 'total'),
            'recent'     => $this->normaliseMoney($recent, 'amount_received'),
            'topDebtors' => $this->normaliseMoney($topDebtors, ['net_amount','amount_paid','balance']),
            'generatedAt'=> date('c'),
        ], 'Finance overview loaded');
    }

    public function invoices(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $page    = $this->page();
        $per     = $this->perPage();
        $offset  = ($page - 1) * $per;
        $status  = trim((string) ($_GET['status'] ?? ''));
        $q       = trim((string) ($_GET['q'] ?? ''));

        $where = [];
        $types = '';
        $params = [];
        if ($status !== '') {
            $where[] = 'si.status = ?';
            $types .= 's';
            $params[] = $status;
        }
        if ($q !== '') {
            $where[] = '(si.invoice_number LIKE ? OR si.fee_type LIKE ? OR s.full_name LIKE ? OR s.index_number LIKE ?)';
            $like = '%' . $q . '%';
            $types .= 'ssss';
            array_push($params, $like, $like, $like, $like);
        }
        $clause = $where ? ('WHERE ' . implode(' AND ', $where)) : '';

        $total = $this->scalarParam($db,
            "SELECT COUNT(*) c FROM student_invoices si
             LEFT JOIN students s ON s.id = si.student_id $clause",
            $types, $params);

        $summary = $this->rowParam($db,
            "SELECT COUNT(*) invoices,
                    COALESCE(SUM(si.net_amount),0) billed,
                    COALESCE(SUM(si.amount_paid),0) collected,
                    COALESCE(SUM(si.balance),0) outstanding
             FROM student_invoices si
             LEFT JOIN students s ON s.id = si.student_id $clause",
            $types, $params) ?? [];

        $rows = $this->rowsParam($db,
            "SELECT si.id, si.invoice_number, si.student_id,
                    COALESCE(s.full_name,'') student_name,
                    COALESCE(s.index_number,'') index_number,
                    si.fee_type, si.description, si.total_amount, si.net_amount,
                    si.amount_paid, si.balance, si.status, si.due_date, si.issue_date
             FROM student_invoices si
             LEFT JOIN students s ON s.id = si.student_id
             $clause
             ORDER BY si.issue_date DESC, si.id DESC
             LIMIT $per OFFSET $offset",
            $types, $params);

        Response::success([
            'summary' => [
                'invoices'    => (int) ($summary['invoices'] ?? 0),
                'billed'      => (float) ($summary['billed'] ?? 0),
                'collected'   => (float) ($summary['collected'] ?? 0),
                'outstanding' => (float) ($summary['outstanding'] ?? 0),
            ],
            'page' => [
                'rows'    => $this->normaliseMoney($rows, ['total_amount','net_amount','amount_paid','balance']),
                'total'   => $total,
                'page'    => $page,
                'perPage' => $per,
                'pages'   => max(1, (int) ceil($total / $per)),
            ],
        ], 'Invoices loaded');
    }

    public function payments(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $page   = $this->page();
        $per    = $this->perPage();
        $offset = ($page - 1) * $per;
        $method = trim((string) ($_GET['method'] ?? ''));
        $q      = trim((string) ($_GET['q'] ?? ''));
        $from   = $this->validDate((string) ($_GET['from'] ?? ''));
        $to     = $this->validDate((string) ($_GET['to'] ?? ''));

        $where = [];
        $types = '';
        $params = [];
        if ($method !== '') {
            $where[] = 'p.payment_method = ?';
            $types .= 's';
            $params[] = $method;
        }
        if ($q !== '') {
            $where[] = '(p.payment_reference LIKE ? OR p.transaction_ref LIKE ? OR p.slip_number LIKE ? OR s.full_name LIKE ?)';
            $like = '%' . $q . '%';
            $types .= 'ssss';
            array_push($params, $like, $like, $like, $like);
        }
        if ($from !== null) {
            $where[] = 'p.payment_date >= ?';
            $types .= 's';
            $params[] = $from;
        }
        if ($to !== null) {
            $where[] = 'p.payment_date <= ?';
            $types .= 's';
            $params[] = $to;
        }
        $clause = $where ? ('WHERE ' . implode(' AND ', $where)) : '';

        $total = $this->scalarParam($db,
            "SELECT COUNT(*) c FROM payments p
             LEFT JOIN students s ON s.id = p.student_id $clause",
            $types, $params);

        $sum = $this->rowParam($db,
            "SELECT COUNT(*) payments, COALESCE(SUM(p.amount_received),0) collected
             FROM payments p LEFT JOIN students s ON s.id = p.student_id $clause",
            $types, $params) ?? [];

        $rows = $this->rowsParam($db,
            "SELECT p.id, p.payment_reference, p.student_id,
                    COALESCE(s.full_name,'') student_name,
                    p.invoice_id, p.amount_received, p.payment_method, p.payment_date,
                    p.transaction_ref, p.slip_number, p.status, p.notes
             FROM payments p
             LEFT JOIN students s ON s.id = p.student_id
             $clause
             ORDER BY p.payment_date DESC, p.id DESC
             LIMIT $per OFFSET $offset",
            $types, $params);

        Response::success([
            'summary' => [
                'payments'  => (int) ($sum['payments'] ?? 0),
                'collected' => (float) ($sum['collected'] ?? 0),
            ],
            'page' => [
                'rows'    => $this->normaliseMoney($rows, 'amount_received'),
                'total'   => $total,
                'page'    => $page,
                'perPage' => $per,
                'pages'   => max(1, (int) ceil($total / $per)),
            ],
        ], 'Payments loaded');
    }

    public function collections(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $daily = $this->rows($db,
            "SELECT payment_date date,
                    COUNT(*) transactions,
                    COALESCE(SUM(amount_received),0) total
             FROM payments
             WHERE payment_date IS NOT NULL
             GROUP BY payment_date
             ORDER BY payment_date DESC
             LIMIT 365");

        $recent = $this->rows($db,
            "SELECT p.id, p.payment_reference, p.student_id,
                    COALESCE(s.full_name,'') student_name,
                    p.amount_received, p.payment_method, p.payment_date, p.status
             FROM payments p LEFT JOIN students s ON s.id = p.student_id
             ORDER BY p.payment_date DESC, p.id DESC LIMIT 30");

        $sum = $this->row($db,
            "SELECT COUNT(*) transactions, COALESCE(SUM(amount_received),0) total
             FROM payments") ?? [];

        Response::success([
            'rangeDays' => null,
            'summary' => [
                'transactions' => (int) ($sum['transactions'] ?? 0),
                'total'        => (float) ($sum['total'] ?? 0),
                'daily'        => $this->normaliseMoney($daily, 'total'),
                'recent'       => $this->normaliseMoney($recent, 'amount_received'),
            ],
        ], 'Collections loaded');
    }

    public function debtors(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $page   = $this->page();
        $per    = $this->perPage();
        $offset = ($page - 1) * $per;
        $q      = trim((string) ($_GET['q'] ?? ''));

        $where = ['si.balance > 0'];
        $types = '';
        $params = [];
        if ($q !== '') {
            $where[] = '(si.invoice_number LIKE ? OR s.full_name LIKE ? OR s.index_number LIKE ?)';
            $like = '%' . $q . '%';
            $types .= 'sss';
            array_push($params, $like, $like, $like);
        }
        $clause = 'WHERE ' . implode(' AND ', $where);

        $total = $this->scalarParam($db,
            "SELECT COUNT(*) c FROM student_invoices si
             LEFT JOIN students s ON s.id = si.student_id $clause",
            $types, $params);

        $buckets = $this->row($db,
            "SELECT COALESCE(SUM(si.balance),0) outstanding,
                    COALESCE(SUM(CASE WHEN si.due_date IS NULL OR si.due_date >= CURDATE() THEN si.balance ELSE 0 END),0) current_bucket,
                    COALESCE(SUM(CASE WHEN si.due_date < CURDATE() AND si.due_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) THEN si.balance ELSE 0 END),0) days30,
                    COALESCE(SUM(CASE WHEN si.due_date < DATE_SUB(CURDATE(), INTERVAL 30 DAY) AND si.due_date >= DATE_SUB(CURDATE(), INTERVAL 60 DAY) THEN si.balance ELSE 0 END),0) days60,
                    COALESCE(SUM(CASE WHEN si.due_date < DATE_SUB(CURDATE(), INTERVAL 60 DAY) THEN si.balance ELSE 0 END),0) days90
             FROM student_invoices si WHERE si.balance > 0") ?? [];

        $rows = $this->rowsParam($db,
            "SELECT si.id, si.invoice_number, si.student_id,
                    COALESCE(s.full_name,'') student_name,
                    COALESCE(s.index_number,'') index_number,
                    si.fee_type, si.net_amount, si.amount_paid, si.balance,
                    si.due_date, si.status,
                    DATEDIFF(CURDATE(), si.due_date) days_overdue
             FROM student_invoices si
             LEFT JOIN students s ON s.id = si.student_id
             $clause
             ORDER BY si.balance DESC, si.due_date ASC
             LIMIT $per OFFSET $offset",
            $types, $params);

        Response::success([
            'summary' => [
                'count'       => $total,
                'outstanding' => (float) ($buckets['outstanding'] ?? 0),
                'buckets' => [
                    'current' => (float) ($buckets['current_bucket'] ?? 0),
                    'days30'  => (float) ($buckets['days30'] ?? 0),
                    'days60'  => (float) ($buckets['days60'] ?? 0),
                    'days90'  => (float) ($buckets['days90'] ?? 0),
                ],
            ],
            'page' => [
                'rows'    => $this->normaliseMoney($rows, ['net_amount','amount_paid','balance']),
                'total'   => $total,
                'page'    => $page,
                'perPage' => $per,
                'pages'   => max(1, (int) ceil($total / $per)),
            ],
        ], 'Debtors loaded');
    }

    public function fee_structures(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $detail = $this->rows($db,
            "SELECT id, program, level, academic_year, semester, fee_type, amount, description, is_active
             FROM fee_structure
             ORDER BY is_active DESC, program ASC, level ASC, fee_type ASC
             LIMIT 500");

        $catalogue = $this->rows($db,
            "SELECT id, fee_name, fee_type, amount, program_name, academic_year, semester, level,
                    is_mandatory, is_active
             FROM fee_structures
             ORDER BY is_active DESC, id ASC
             LIMIT 500");

        $programs = $this->rows($db,
            "SELECT DISTINCT program FROM fee_structure WHERE program IS NOT NULL AND program <> '' ORDER BY program ASC");

        Response::success([
            'detail'    => $this->normaliseMoney($detail, 'amount'),
            'catalogue' => $this->normaliseMoney($catalogue, 'amount'),
            'programs'  => array_map(static fn ($r) => (string) $r['program'], $programs),
            'summary'   => ['detail' => count($detail), 'catalogue' => count($catalogue)],
        ], 'Fee structures loaded');
    }

    public function payroll(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $employees = $this->rows($db,
            "SELECT pe.id, pe.staff_id, pe.basic_salary, pe.salary_grade, pe.status,
                    COALESCE(NULLIF(s.full_name,''), CONCAT('Staff #', pe.staff_id)) name,
                    COALESCE(s.department,'') department
             FROM payroll_employees pe
             LEFT JOIN staff s ON s.id = pe.staff_id
             ORDER BY pe.basic_salary DESC, pe.id ASC
             LIMIT 300");

        $runs = $this->rows($db,
            "SELECT id, period, start_date, end_date, total_gross, total_net, status, employee_count
             FROM payroll_runs
             ORDER BY start_date DESC, id DESC
             LIMIT 18");

        $periods = $this->rows($db,
            "SELECT id, period_name, start_date, end_date, status
             FROM payroll_periods
             ORDER BY start_date DESC, id DESC
             LIMIT 18");

        $sum = $this->row($db,
            "SELECT COUNT(*) employees, COALESCE(SUM(basic_salary),0) monthly
             FROM payroll_employees WHERE status = 'active'") ?? [];

        Response::success([
            'summary' => [
                'employees'   => (int) ($sum['employees'] ?? 0),
                'monthlyBill' => (float) ($sum['monthly'] ?? 0),
            ],
            'employees' => $this->normaliseMoney($employees, 'basic_salary'),
            'runs'      => $this->normaliseMoney($runs, ['total_gross','total_net']),
            'periods'   => $periods,
        ], 'Payroll loaded');
    }

    public function chart_accounts(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $rows = $this->rows($db,
            "SELECT id, account_code, account_name, account_type, description, is_active
             FROM chart_of_accounts
             ORDER BY account_code ASC
             LIMIT 500");

        $byType = [];
        foreach ($rows as $r) {
            $byType[(string) ($r['account_type'] ?: 'Other')][] = $r;
        }

        Response::success([
            'accounts' => $rows,
            'byType'   => $byType,
            'summary'  => ['accounts' => count($rows), 'types' => count($byType)],
        ], 'Chart of accounts loaded');
    }

    public function providers(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $rows = $this->rows($db,
            "SELECT id, provider_key, provider_name, provider_type, is_enabled, status,
                    is_test_mode, supported_currencies
             FROM payment_providers
             ORDER BY sort_order ASC, id ASC
             LIMIT 200");

        $enabled = 0;
        foreach ($rows as $r) {
            if ((int) ($r['is_enabled'] ?? 0) === 1) $enabled++;
        }

        Response::success([
            'providers' => $rows,
            'summary'   => ['providers' => count($rows), 'enabled' => $enabled],
        ], 'Payment providers loaded');
    }

    public function statement(): void
    {
        $db = $this->guard();
        $this->requireGet();

        $id = (int) ($_GET['invoice_id'] ?? 0);
        $number = trim((string) ($_GET['invoice_number'] ?? ''));
        if ($id <= 0 && $number === '') {
            Response::error('Provide invoice_id or invoice_number.', 422);
        }

        $invoice = $id > 0
            ? $this->rowParam($db,
                "SELECT si.*, COALESCE(s.full_name,'') student_name, COALESCE(s.index_number,'') index_number,
                        COALESCE(s.program,'') program
                 FROM student_invoices si LEFT JOIN students s ON s.id = si.student_id
                 WHERE si.id = ? LIMIT 1", 'i', [$id])
            : $this->rowParam($db,
                "SELECT si.*, COALESCE(s.full_name,'') student_name, COALESCE(s.index_number,'') index_number,
                        COALESCE(s.program,'') program
                 FROM student_invoices si LEFT JOIN students s ON s.id = si.student_id
                 WHERE si.invoice_number = ? LIMIT 1", 's', [$number]);

        if (!$invoice) {
            Response::notFound('Invoice not found.');
        }

        $payments = [];
        if ((int) ($invoice['student_id'] ?? 0) > 0) {
            $payments = $this->rowsParam($db,
                "SELECT id, payment_reference, amount_received, payment_method, payment_date,
                        transaction_ref, slip_number, status
                 FROM payments WHERE student_id = ?
                 ORDER BY payment_date DESC, id DESC LIMIT 100",
                'i', [(int) $invoice['student_id']]);
        }

        Response::success([
            'invoice'  => $this->normaliseMoney([$invoice], ['total_amount','net_amount','amount_paid','balance'])[0],
            'payments' => $this->normaliseMoney($payments, 'amount_received'),
            'note'     => $payments ? null : 'No payment receipts are linked to this invoice yet.',
        ], 'Statement loaded');
    }

    /* ------------------------------------------------------------------ */
    /* Write endpoints                                                    */
    /* ------------------------------------------------------------------ */

    public function record_payment(): void
    {
        $db = $this->guard();
        $this->requirePost();
        $in = $this->readInput();

        $invoiceId = (int) ($in['invoice_id'] ?? 0);
        $amount    = round((float) ($in['amount'] ?? 0), 2);
        $method    = trim((string) ($in['payment_method'] ?? 'Cash'));
        $reference = trim((string) ($in['transaction_ref'] ?? ''));
        $notes     = trim((string) ($in['notes'] ?? ''));

        if ($invoiceId <= 0) Response::error('A valid invoice is required.', 422);
        if ($amount <= 0) Response::error('The payment amount must be greater than zero.', 422);
        if ($method === '') $method = 'Cash';

        $invoice = $this->rowParam($db, "SELECT * FROM student_invoices WHERE id = ? LIMIT 1", 'i', [$invoiceId]);
        if (!$invoice) Response::notFound('Invoice not found.');
        if ($amount > (float) $invoice['balance'] + 0.01) {
            Response::error('The amount exceeds the outstanding balance of this invoice.', 422);
        }

        $ref = 'PAY' . date('YmdHis') . random_int(100, 999);
        $today = date('Y-m-d');
        $userId = (int) ($this->auth->getUserId() ?? 0);

        $db->begin_transaction();
        try {
            $stmt = $db->prepare(
                "INSERT INTO payments
                    (payment_reference, student_id, invoice_id, amount_received, payment_method,
                     payment_date, transaction_ref, slip_number, status, received_by, notes)
                 VALUES (?, ?, ?, ?, ?, ?, ?, NULL, 'Completed', ?, ?)"
            );
            $studentId = (int) $invoice['student_id'];
            $receivedBy = (string) $userId;
            $stmt->bind_param('siidsssss', $ref, $studentId, $invoiceId, $amount, $method, $today, $reference, $receivedBy, $notes);
            $stmt->execute();
            $paymentId = $stmt->insert_id;
            $stmt->close();

            $newPaid = round((float) $invoice['amount_paid'] + $amount, 2);
            $net     = (float) $invoice['net_amount'];
            $balance = round(max(0, $net - $newPaid), 2);
            $status  = $balance <= 0.01 ? 'Paid' : ($newPaid > 0 ? 'Partially Paid' : 'Pending');

            $upd = $db->prepare("UPDATE student_invoices SET amount_paid = ?, balance = ?, status = ? WHERE id = ?");
            $upd->bind_param('ddsi', $newPaid, $balance, $status, $invoiceId);
            $upd->execute();
            $upd->close();

            $db->commit();
        } catch (Throwable $e) {
            $db->rollback();
            error_log('[bursar.record_payment] ' . $e->getMessage());
            Response::error('The payment could not be recorded. Please try again.', 500);
        }

        Response::created([
            'payment' => [
                'id' => (int) $paymentId,
                'payment_reference' => $ref,
                'invoice_id' => $invoiceId,
                'amount' => $amount,
                'payment_method' => $method,
                'payment_date' => $today,
            ],
            'invoice' => [
                'id' => $invoiceId,
                'amount_paid' => $newPaid,
                'balance' => $balance,
                'status' => $status,
            ],
        ], 'Payment recorded');
    }

    public function create_invoice(): void
    {
        $db = $this->guard();
        $this->requirePost();
        $in = $this->readInput();

        $studentId = (int) ($in['student_id'] ?? 0);
        $feeType   = trim((string) ($in['fee_type'] ?? 'Tuition'));
        $description = trim((string) ($in['description'] ?? ''));
        $total     = round((float) ($in['total_amount'] ?? 0), 2);
        $dueDate   = $this->validDate((string) ($in['due_date'] ?? '')) ?? date('Y-m-d', strtotime('+30 days'));

        if ($feeType === '') $feeType = 'Tuition';
        if ($total <= 0) Response::error('The invoice amount must be greater than zero.', 422);

        $number = 'INV-' . date('YmdHis') . random_int(100, 999);
        $today  = date('Y-m-d');

        $stmt = $db->prepare(
            "INSERT INTO student_invoices
                (invoice_number, student_id, fee_type, description, total_amount, net_amount,
                 amount_paid, balance, status, due_date, issue_date)
             VALUES (?, ?, ?, ?, ?, ?, 0, ?, 'Pending', ?, ?)"
        );
        if (!$stmt) {
            Response::error('Unable to prepare the invoice.', 500);
        }
        $stmt->bind_param('sisdddss', $number, $studentId, $feeType, $description, $total, $total, $total, $dueDate, $today);
        $stmt->execute();
        $newId = $stmt->insert_id;
        $stmt->close();

        Response::created([
            'invoice' => [
                'id' => (int) $newId,
                'invoice_number' => $number,
                'student_id' => $studentId,
                'fee_type' => $feeType,
                'net_amount' => $total,
                'balance' => $total,
                'status' => 'Pending',
                'due_date' => $dueDate,
                'issue_date' => $today,
            ],
        ], 'Invoice created');
    }

    public function create_fee_structure(): void
    {
        $db = $this->guard();
        $this->requirePost();
        $in = $this->readInput();

        $name    = trim((string) ($in['fee_name'] ?? ''));
        $type    = trim((string) ($in['fee_type'] ?? 'Tuition'));
        $amount  = round((float) ($in['amount'] ?? 0), 2);
        $program = trim((string) ($in['program_name'] ?? ''));
        $year    = trim((string) ($in['academic_year'] ?? date('Y')));
        $semester = trim((string) ($in['semester'] ?? ''));
        $level   = trim((string) ($in['level'] ?? ''));
        $mandatory = (int) ($in['is_mandatory'] ?? 0) === 1 ? 1 : 0;

        if ($name === '') Response::error('A fee name is required.', 422);
        if ($amount <= 0) Response::error('The fee amount must be greater than zero.', 422);

        $stmt = $db->prepare(
            "INSERT INTO fee_structures
                (fee_name, fee_type, amount, program_name, academic_year, semester, level, is_mandatory, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)"
        );
        $stmt->bind_param('ssdssssi', $name, $type, $amount, $program, $year, $semester, $level, $mandatory);
        $stmt->execute();
        $newId = $stmt->insert_id;
        $stmt->close();

        Response::created(['id' => (int) $newId, 'fee_name' => $name, 'amount' => $amount], 'Fee structure created');
    }

    public function create_account(): void
    {
        $db = $this->guard();
        $this->requirePost();
        $in = $this->readInput();

        $code = trim((string) ($in['account_code'] ?? ''));
        $name = trim((string) ($in['account_name'] ?? ''));
        $type = trim((string) ($in['account_type'] ?? 'Asset'));
        $desc = trim((string) ($in['description'] ?? ''));

        if ($code === '') Response::error('An account code is required.', 422);
        if ($name === '') Response::error('An account name is required.', 422);

        $exists = $this->scalarParam($db, "SELECT COUNT(*) c FROM chart_of_accounts WHERE account_code = ?", 's', [$code]);
        if ($exists > 0) {
            Response::error('That account code already exists.', 422);
        }

        $stmt = $db->prepare(
            "INSERT INTO chart_of_accounts (account_code, account_name, account_type, description, is_active)
             VALUES (?, ?, ?, ?, 1)"
        );
        $stmt->bind_param('ssss', $code, $name, $type, $desc);
        $stmt->execute();
        $newId = $stmt->insert_id;
        $stmt->close();

        Response::created(['id' => (int) $newId, 'account_code' => $code, 'account_name' => $name], 'Account created');
    }

    /* ------------------------------------------------------------------ */
    /* Guards + helpers                                                   */
    /* ------------------------------------------------------------------ */

    private function guard(): mysqli
    {
        $this->auth->requireAuth();

        $role = strtolower((string) ($_SESSION['role'] ?? ''));
        $allowed = ['bursar', 'finance', 'accountant', 'director general', 'ceo', 'director'];
        $ok = false;
        foreach ($allowed as $needle) {
            if ($needle !== '' && strpos($role, $needle) !== false) {
                $ok = true;
                break;
            }
        }
        if (!$ok) {
            Response::forbidden('This finance workspace is restricted to authorised finance offices.');
        }

        $db = getSystemConnection();
        if (!$db instanceof mysqli) {
            Response::error('Financial data is temporarily unavailable.', 503);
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
