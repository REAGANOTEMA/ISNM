<?php
/**
 * Public OTP API — phone verification for applicants.
 *
 * Routes:
 *   POST /api/otp/request  { phone }
 *   POST /api/otp/verify   { phone, code }
 *
 * No session is required. Codes are rate-limited, hashed at rest and expire
 * after 10 minutes. A successful verification returns a single-use token that
 * /api/applications/submit validates before accepting an application.
 */

require_once __DIR__ . '/../../includes/application_service.php';

class Api_Otp
{
    private $auth;

    public function __construct($auth = null)
    {
        $this->auth = $auth;
    }

    public function request(): void
    {
        $this->requirePost();
        header('Cache-Control: no-store');

        $input = $this->readInput();
        $phone = (string) ($input['phone'] ?? '');
        $purpose = $this->purpose($input);

        $website = getWebsiteConnection();
        if (!$website instanceof mysqli) {
            Response::error('Verification is temporarily unavailable. Please try again later.', 503);
        }

        isnm_ensure_application_schema($website);
        $result = isnm_issue_otp($website, $phone, $purpose);

        if (empty($result['success'])) {
            Response::error((string) $result['message'], (int) ($result['status'] ?? 400));
        }

        $payload = [
            'sent'      => true,
            'expiresIn' => (int) ($result['expiresIn'] ?? 600),
        ];
        if (!empty($result['debugCode'])) {
            // Only present when SMS_DRIVER=log (local development).
            $payload['devCode'] = (string) $result['debugCode'];
        }

        Response::success($payload, (string) $result['message']);
    }

    public function verify(): void
    {
        $this->requirePost();
        header('Cache-Control: no-store');

        $input = $this->readInput();
        $phone = (string) ($input['phone'] ?? '');
        $code = (string) ($input['code'] ?? '');
        $purpose = $this->purpose($input);

        $website = getWebsiteConnection();
        if (!$website instanceof mysqli) {
            Response::error('Verification is temporarily unavailable. Please try again later.', 503);
        }

        isnm_ensure_application_schema($website);
        $result = isnm_verify_otp($website, $phone, $code, $purpose);

        if (empty($result['success'])) {
            Response::error((string) $result['message'], (int) ($result['status'] ?? 400));
        }

        Response::success([
            'verified' => true,
            'token'    => (string) ($result['token'] ?? ''),
        ], (string) $result['message']);
    }

    private function purpose(array $input): string
    {
        $purpose = strtolower(trim((string) ($input['purpose'] ?? 'application')));
        return preg_match('/^[a-z0-9_-]{1,40}$/', $purpose) ? $purpose : 'application';
    }

    private function requirePost(): void
    {
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
            Response::methodNotAllowed('POST');
        }
    }

    private function readInput(): array
    {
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
}
