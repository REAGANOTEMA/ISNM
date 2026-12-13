<?php
/**
 * ISNM SMS Service
 *
 * Sends transactional SMS through Africa's Talking. When no provider is
 * configured (or SMS_DRIVER=log) messages are written to a local log file so
 * the OTP flow can be exercised without spending credits.
 *
 * Configuration (read via .env / environment):
 *   SMS_DRIVER   log | africastalking        (default: log)
 *   AT_API_KEY   Africa's Talking API key
 *   AT_USERNAME  Africa's Talking username (use "sandbox" for testing)
 *   AT_SENDER_ID Optional alphanumeric sender / shortcode
 *   AT_ENV       sandbox | production        (default: sandbox)
 *
 * Secrets are never logged or returned to the client.
 */

if (!function_exists('isnm_sms_env')) {
    function isnm_sms_env(string $key, string $default = ''): string
    {
        if (function_exists('isnm_env')) {
            $value = isnm_env($key, null);
            if ($value !== null && $value !== '') {
                return (string) $value;
            }
        }
        $value = getenv($key);
        return ($value === false || $value === '') ? $default : (string) $value;
    }
}

if (!class_exists('SmsService')) {
    class SmsService
    {
        public static function driver(): string
        {
            return strtolower(trim(isnm_sms_env('SMS_DRIVER', 'log')));
        }

        /** @return array{success:bool,driver:string,error?:string} */
        public static function send(string $to, string $message): array
        {
            $driver = self::driver();
            if ($driver === 'africastalking' || $driver === 'at') {
                return self::sendAfricaTalking($to, $message);
            }
            return self::sendLog($to, $message);
        }

        private static function sendLog(string $to, string $message): array
        {
            $dir = dirname(__DIR__) . '/storage/logs';
            if (!is_dir($dir)) {
                @mkdir($dir, 0775, true);
            }
            $line = json_encode([
                'to'      => $to,
                'message' => $message,
                'driver'  => 'log',
                'at'      => date('c'),
            ], JSON_UNESCAPED_SLASHES);
            if (is_dir($dir) && is_writable($dir)) {
                @file_put_contents($dir . '/sms.log', $line . PHP_EOL, FILE_APPEND | LOCK_EX);
            }
            error_log('[SMS:log] ' . $message . ' -> ' . $to);
            return ['success' => true, 'driver' => 'log'];
        }

        private static function sendAfricaTalking(string $to, string $message): array
        {
            $apiKey   = trim(isnm_sms_env('AT_API_KEY', ''));
            $username = trim(isnm_sms_env('AT_USERNAME', 'sandbox'));
            $sender   = trim(isnm_sms_env('AT_SENDER_ID', ''));
            $env      = strtolower(trim(isnm_sms_env('AT_ENV', 'sandbox')));

            if ($apiKey === '' || $username === '') {
                error_log('[SMS] Africa\'s Talking is selected but AT_API_KEY/AT_USERNAME are missing.');
                return ['success' => false, 'driver' => 'africastalking', 'error' => 'SMS provider is not configured.'];
            }

            $host = $env === 'production'
                ? 'https://api.africastalking.com'
                : 'https://api.sandbox.africastalking.com';
            $url = $host . '/version1/messaging';

            $payload = [
                'username' => $username,
                'to'       => $to,
                'message'  => $message,
            ];
            if ($sender !== '') {
                $payload['from'] = $sender;
            }

            $headers = [
                'apiKey: ' . $apiKey,
                'Accept: application/json',
                'Content-Type: application/x-www-form-urlencoded',
            ];

            $raw = '';
            $httpCode = 0;

            if (function_exists('curl_init')) {
                $ch = curl_init($url);
                curl_setopt_array($ch, [
                    CURLOPT_RETURNTRANSFER => true,
                    CURLOPT_POST           => true,
                    CURLOPT_POSTFIELDS     => http_build_query($payload),
                    CURLOPT_HTTPHEADER     => $headers,
                    CURLOPT_TIMEOUT        => 15,
                    CURLOPT_CONNECTTIMEOUT => 8,
                ]);
                $raw = (string) curl_exec($ch);
                $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
                if ($raw === '' && curl_error($ch)) {
                    error_log('[SMS] cURL error: ' . curl_error($ch));
                }
                curl_close($ch);
            } else {
                $context = stream_context_create([
                    'http' => [
                        'method'        => 'POST',
                        'header'        => implode("\r\n", $headers),
                        'content'       => http_build_query($payload),
                        'timeout'       => 15,
                        'ignore_errors' => true,
                    ],
                ]);
                $raw = (string) @file_get_contents($url, false, $context);
                if (isset($http_response_header[0]) && preg_match('/\s(\d{3})\s/', $http_response_header[0], $m)) {
                    $httpCode = (int) $m[1];
                }
            }

            $decoded = json_decode($raw, true);
            $status = '';
            if (is_array($decoded)) {
                $recipients = $decoded['SMSMessageData']['Recipients'] ?? [];
                if (is_array($recipients) && isset($recipients[0]['status'])) {
                    $status = (string) $recipients[0]['status'];
                }
                if (isset($decoded['SMSMessageData']['Message'])) {
                    $status = $status !== '' ? $status : (string) $decoded['SMSMessageData']['Message'];
                }
            }

            $success = $httpCode >= 200 && $httpCode < 300 && stripos($status, 'success') !== false;
            if (!$success) {
                error_log('[SMS] Africa\'s Talking send failed (HTTP ' . $httpCode . '): ' . substr($raw, 0, 300));
            }

            return [
                'success' => $success,
                'driver'  => 'africastalking',
                'error'   => $success ? null : 'SMS could not be delivered right now.',
                'status'  => $status,
            ];
        }
    }
}
