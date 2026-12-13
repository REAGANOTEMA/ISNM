<?php
/**
 * Public Applications API.
 *
 * Route:
 *   POST /api/applications/submit   (multipart/form-data)
 *
 * Accepts the online admission form, enforces SMS phone verification, validates
 * and stores uploaded documents, then records the application in the website
 * database (and best-effort mirrors a summary into the legacy system table so
 * staff dashboards stay in sync).
 */

require_once __DIR__ . '/../../includes/application_service.php';

class Api_Applications
{
    private $auth;

    private const LEVELS = ['Certificate', 'Diploma Extension'];
    private const COURSES = ['Nursing', 'Midwifery'];
    private const INTAKES = ['January', 'July'];
    private const GENDERS = ['Male', 'Female', 'Other'];

    private const DOC_MIME = [
        'application/pdf' => 'pdf',
        'image/jpeg'      => 'jpg',
        'image/png'       => 'png',
        'application/msword' => 'doc',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => 'docx',
    ];

    private const IMAGE_MIME = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/gif'  => 'gif',
    ];

    public function __construct($auth = null)
    {
        $this->auth = $auth;
    }

    public function submit(): void
    {
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
            Response::methodNotAllowed('POST');
        }

        $website = getWebsiteConnection();
        if (!$website instanceof mysqli) {
            Response::error('Applications are temporarily unavailable. Please try again later.', 503);
        }

        isnm_ensure_application_schema($website);

        $input = $this->readInput();
        $data = $this->validate($input);

        if (!isnm_consume_verification($website, $data['phone'], (string) ($input['verificationToken'] ?? ''), 'application')) {
            Response::error('Please verify your phone number before submitting your application.', 422);
        }

        $appNumber = isnm_generate_application_number($website);
        $relativeDir = 'uploads/applications/' . $appNumber;
        $absoluteDir = dirname(__DIR__, 2) . '/' . $relativeDir;

        $photo = isnm_handle_upload('photo', $absoluteDir, self::IMAGE_MIME, 2 * 1024 * 1024, true);
        if (!$photo['ok']) {
            Response::error('Passport photo: ' . $photo['error'], 422);
        }

        $academic = isnm_handle_upload('academicDocument', $absoluteDir, self::DOC_MIME, 5 * 1024 * 1024, true);
        if (!$academic['ok']) {
            Response::error('Academic document: ' . $academic['error'], 422);
        }

        $docMap = [
            'uceCertificateDoc'   => 'uce_certificate_doc',
            'uaceCertificateDoc'  => 'uace_certificate_doc',
            'unmebResultSlip'     => 'unmeb_result_slip',
            'unmebCertificate'    => 'unmeb_certificate',
            'enrolmentCertificate'=> 'enrolment_certificate',
            'practicingLicenseDoc'=> 'practicing_license_doc',
            'academicTranscript'  => 'academic_transcript',
        ];

        $documentPaths = [];
        foreach ($docMap as $field => $column) {
            $upload = isnm_handle_upload($field, $absoluteDir, self::DOC_MIME, 5 * 1024 * 1024, false);
            if (!$upload['ok']) {
                Response::error(ucfirst($field) . ': ' . $upload['error'], 422);
            }
            $documentPaths[$column] = $upload['path'] !== null ? $relativeDir . '/' . $upload['path'] : null;
        }

        $submittedAt = isnm_db_now($website);
        $fields = [
            'application_number'   => $appNumber,
            'first_name'           => $data['firstName'],
            'surname'              => $data['surname'],
            'other_name'           => $data['otherName'],
            'date_of_birth'        => $data['dateOfBirth'],
            'gender'               => $data['gender'],
            'nationality'          => $data['nationality'],
            'email'                => $data['email'],
            'phone'                => $data['phone'],
            'address'              => $data['address'],
            'program_applied'      => $data['course'],
            'previous_school'      => $data['previousSchool'],
            'uce_results'          => $data['uceResults'],
            'uace_results'         => $data['uaceResults'],
            'academic_document'    => $relativeDir . '/' . $academic['path'],
            'photo'                => $relativeDir . '/' . $photo['path'],
            'uce_certificate_doc'  => $documentPaths['uce_certificate_doc'],
            'uace_certificate_doc' => $documentPaths['uace_certificate_doc'],
            'unmeb_result_slip'    => $documentPaths['unmeb_result_slip'],
            'unmeb_certificate'    => $documentPaths['unmeb_certificate'],
            'enrolment_certificate'=> $documentPaths['enrolment_certificate'],
            'practicing_license_doc'=> $documentPaths['practicing_license_doc'],
            'academic_transcript'  => $documentPaths['academic_transcript'],
            'status'               => 'Pending',
            'submitted_at'         => $submittedAt,
            'phone_verified_at'    => $submittedAt,
        ];
        $fields['intake'] = $data['intake'];

        try {
            isnm_store_application($website, $fields);
        } catch (Throwable $e) {
            error_log('[applications] store failed: ' . $e->getMessage());
            Response::error('We could not save your application. Please try again or contact the admissions office.', 500);
        }

        $system = getSystemConnection();
        if ($system instanceof mysqli) {
            isnm_mirror_system_application($system, $fields);
        }

        $this->notify($data, $appNumber);

        Response::success([
            'applicationNumber' => $appNumber,
            'submittedAt'       => $submittedAt,
            'firstName'         => $data['firstName'],
            'surname'           => $data['surname'],
            'programme'         => $data['level'] . ' — ' . $data['course'],
            'intake'            => $data['intake'],
        ], 'Application submitted successfully.');
    }

    private function validate(array $input): array
    {
        $clean = function ($value, int $max = 255): string {
            $value = strip_tags(trim((string) $value));
            return mb_substr($value, 0, $max);
        };

        $firstName  = $clean($input['firstName'] ?? '', 100);
        $surname    = $clean($input['surname'] ?? '', 100);
        $otherName  = $clean($input['otherName'] ?? '', 100);
        $dob        = $clean($input['dateOfBirth'] ?? '', 10);
        $gender     = $clean($input['gender'] ?? '', 20);
        $nationality = $clean($input['nationality'] ?? 'Ugandan', 100) ?: 'Ugandan';
        $email      = strtolower($clean($input['email'] ?? '', 255));
        $phoneRaw   = $clean($input['phone'] ?? '', 50);
        $level      = $clean($input['level'] ?? '', 40);
        $course     = $clean($input['course'] ?? '', 100);
        $intake     = $clean($input['intake'] ?? '', 40);
        $previousSchool = $clean($input['previousSchool'] ?? '', 255);
        $district   = $clean($input['district'] ?? '', 100);
        $village    = $clean($input['village'] ?? '', 120);

        if ($firstName === '' || $surname === '') {
            Response::error('Please enter your first name and surname.', 422);
        }
        if (!in_array($level, self::LEVELS, true)) {
            Response::error('Please choose a valid programme level.', 422);
        }
        if (!in_array($course, self::COURSES, true)) {
            Response::error('Please choose Nursing or Midwifery.', 422);
        }
        if (!in_array($intake, self::INTAKES, true)) {
            Response::error('Please choose an intake period.', 422);
        }
        if (!in_array($gender, self::GENDERS, true)) {
            Response::error('Please select your gender.', 422);
        }
        if ($dob === '' || !strtotime($dob)) {
            Response::error('Please enter a valid date of birth.', 422);
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            Response::error('Please enter a valid email address.', 422);
        }

        $phone = isnm_normalize_phone($phoneRaw);
        if ($phone === false) {
            Response::error('Please enter a valid Ugandan phone number (e.g. 0700123456).', 422);
        }

        $uceIndex = $clean($input['uceIndexNumber'] ?? '', 60);
        $uceYear  = $clean($input['uceYear'] ?? '', 10);
        $uaceIndex = $clean($input['uaceIndexNumber'] ?? '', 60);
        $uaceYear  = $clean($input['uaceYear'] ?? '', 10);

        $uceResults = $uceIndex !== '' ? trim($uceIndex . ($uceYear !== '' ? ' (' . $uceYear . ')' : '')) : null;
        $uaceResults = $uaceIndex !== '' ? trim($uaceIndex . ($uaceYear !== '' ? ' (' . $uaceYear . ')' : '')) : null;

        $address = trim(implode(', ', array_filter([$village, $district]))) ?: null;

        return [
            'firstName'      => $firstName,
            'surname'        => $surname,
            'otherName'      => $otherName ?: null,
            'dateOfBirth'    => date('Y-m-d', strtotime($dob)),
            'gender'         => $gender,
            'nationality'    => $nationality,
            'email'          => $email,
            'phone'          => $phone,
            'level'          => $level,
            'course'         => $course,
            'intake'         => $intake,
            'previousSchool' => $previousSchool ?: null,
            'address'        => $address,
            'uceResults'     => $uceResults,
            'uaceResults'    => $uaceResults,
        ];
    }

    private function notify(array $data, string $appNumber): void
    {
        try {
            $fullName = trim($data['firstName'] . ' ' . ($data['otherName'] ?? '') . ' ' . $data['surname']);
            $subject = 'Application Received — Iganga School of Nursing & Midwifery';
            $body = '<p>Dear ' . htmlspecialchars($data['firstName'], ENT_QUOTES, 'UTF-8') . ',</p>'
                . '<p>Thank you for applying to Iganga School of Nursing and Midwifery. Your application has been received.</p>'
                . '<table cellpadding="6" style="border-collapse:collapse">'
                . '<tr><td><strong>Application ID</strong></td><td>' . htmlspecialchars($appNumber, ENT_QUOTES, 'UTF-8') . '</td></tr>'
                . '<tr><td><strong>Programme</strong></td><td>' . htmlspecialchars($data['level'] . ' — ' . $data['course'], ENT_QUOTES, 'UTF-8') . '</td></tr>'
                . '<tr><td><strong>Intake</strong></td><td>' . htmlspecialchars($data['intake'], ENT_QUOTES, 'UTF-8') . '</td></tr>'
                . '<tr><td><strong>Status</strong></td><td>Pending review</td></tr>'
                . '</table>'
                . '<p>Please keep this Application ID safe. The admissions office will contact you about the next steps.</p>'
                . '<p>Iganga School of Nursing and Midwifery</p>';

            if (function_exists('sendEmail')) {
                sendEmail($data['email'], $subject, $body);
            } elseif (function_exists('sendProfessionalEmail')) {
                sendProfessionalEmail($data['email'], $fullName, $subject, $body);
            }
        } catch (Throwable $e) {
            error_log('[applications] confirmation email skipped: ' . $e->getMessage());
        }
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
}
