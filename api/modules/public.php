<?php
/**
 * Public API Module — read-only content for the React frontend.
 * Routes: GET /api/public/home
 */
class Api_Public {
    private $auth;

    public function __construct($auth = null) {
        $this->auth = $auth;
    }

    public function home(): void {
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
            Response::methodNotAllowed('GET');
        }

        header('Cache-Control: public, max-age=60, stale-while-revalidate=300');
        header('X-Content-Type-Options: nosniff');

        try {
            $system = getSystemConnection();
            $website = getWebsiteConnection();

            Response::success([
                'stats' => $this->stats($system, $website),
                'news' => $this->news($website, $system),
                'events' => $this->events($website),
                'testimonials' => $this->testimonials($website),
                'generatedAt' => date('c'),
            ], 'Homepage content loaded');
        } catch (Throwable $e) {
            error_log('[API public/home] ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
            Response::error('Unable to load homepage content', 500);
        }
    }

    /** GET /api/public/programs — active academic programmes (deduplicated). */
    public function programs(): void {
        $this->requireGet();
        header('Cache-Control: public, max-age=300, stale-while-revalidate=600');

        $website = getWebsiteConnection();
        $items = [];
        if ($website instanceof mysqli) {
            $result = @$website->query(
                "SELECT id, program_code, program_name, program_type, duration_years, total_fee
                 FROM programs
                 WHERE is_active = 1
                   AND LOWER(COALESCE(program_type, '')) NOT LIKE '%degree%'
                   AND LOWER(program_name) NOT LIKE '%bachelor%'
                   AND LOWER(program_code) <> 'bnm'
                 ORDER BY FIELD(program_type,'Certificate','Diploma','Degree'), duration_years ASC, program_name ASC"
            );
            if ($result) {
                $seen = [];
                while ($row = $result->fetch_assoc()) {
                    $code = (string) $row['program_code'];
                    if (isset($seen[$code])) {
                        continue;
                    }
                    $seen[$code] = true;
                    $items[] = [
                        'id' => (int) $row['id'],
                        'code' => $code,
                        'name' => (string) $row['program_name'],
                        'type' => $row['program_type'] !== null ? (string) $row['program_type'] : null,
                        'durationYears' => $row['duration_years'] !== null ? (int) $row['duration_years'] : null,
                        'totalFee' => $row['total_fee'] !== null ? (float) $row['total_fee'] : null,
                    ];
                }
            } else {
                error_log('[API public/programs] ' . $website->error);
            }
        }

        Response::success(['programs' => $items], 'Programs loaded');
    }

    /** GET /api/public/news — full published news feed. */
    public function newsList(): void {
        $this->requireGet();
        header('Cache-Control: public, max-age=60, stale-while-revalidate=300');

        $website = getWebsiteConnection();
        $system = getSystemConnection();
        Response::success(['news' => $this->news($website, $system, 24)], 'News loaded');
    }

    /** GET /api/public/announcements — public institutional announcements. */
    public function announcements(): void {
        $this->requireGet();
        header('Cache-Control: public, max-age=60, stale-while-revalidate=300');

        $website = getWebsiteConnection();
        $items = [];
        if ($website instanceof mysqli) {
            // Exclude staff-only notices; show active, non-expired announcements.
            $result = @$website->query(
                "SELECT id, title, body, priority, created_at
                 FROM announcements
                 WHERE is_active = 1
                   AND (expires_at IS NULL OR expires_at >= CURDATE())
                   AND (target_audience IS NULL OR target_audience <> 'Staff')
                 ORDER BY created_at DESC, id DESC LIMIT 20"
            );
            if ($result) {
                while ($row = $result->fetch_assoc()) {
                    $items[] = [
                        'id' => (int) $row['id'],
                        'title' => (string) $row['title'],
                        'body' => (string) $row['body'],
                        'priority' => $row['priority'] !== null ? (string) $row['priority'] : null,
                        'publishedAt' => $row['created_at'] !== null ? (string) $row['created_at'] : null,
                    ];
                }
            }
        }
        Response::success(['announcements' => $items], 'Announcements loaded');
    }

    /** POST /api/public/contact — store a website contact message. */
    public function contact(): void {
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
            Response::methodNotAllowed('POST');
        }

        $raw = file_get_contents('php://input') ?: '';
        $payload = json_decode($raw, true);
        if (!is_array($payload)) {
            $payload = $_POST;
        }

        // Honeypot: silently accept obvious bots without storing anything.
        if (!empty($payload['website'])) {
            Response::success(null, 'Thank you for your message.');
        }

        $clean = static function ($value, int $max): string {
            $value = trim(strip_tags((string) $value));
            return function_exists('mb_substr') ? mb_substr($value, 0, $max) : substr($value, 0, $max);
        };

        $firstName = $clean($payload['firstName'] ?? '', 100);
        $lastName  = $clean($payload['lastName'] ?? '', 100);
        $email     = trim((string) ($payload['email'] ?? ''));
        $phone     = $clean($payload['phone'] ?? '', 20);
        $subject   = $clean($payload['subject'] ?? '', 200);
        $message   = $clean($payload['message'] ?? '', 5000);

        if ($firstName === '' || $lastName === '' || $email === '' || $phone === '' || $subject === '' || $message === '') {
            Response::error('Please fill in all required fields.', 422);
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            Response::error('Please enter a valid email address.', 422);
        }
        if (!preg_match('/^\+?[0-9][0-9\s\-()]{6,19}$/', $phone)) {
            Response::error('Please enter a valid phone number (e.g., 0700123456 or +256700123456).', 422);
        }

        $website = getWebsiteConnection();
        if (!$website instanceof mysqli) {
            Response::error('The website database is currently unavailable.', 503);
        }

        $stmt = $website->prepare(
            "INSERT INTO contact_submissions (first_name, last_name, email, phone, subject, message, status, created_at)
             VALUES (?, ?, ?, ?, ?, ?, 'unread', NOW())"
        );
        if (!$stmt) {
            error_log('[API public/contact] prepare failed: ' . $website->error);
            Response::error('Sorry, something went wrong. Please try again later.', 500);
        }
        $stmt->bind_param('ssssss', $firstName, $lastName, $email, $phone, $subject, $message);
        if (!$stmt->execute()) {
            error_log('[API public/contact] execute failed: ' . $stmt->error);
            $stmt->close();
            Response::error('Sorry, something went wrong. Please try again later.', 500);
        }
        $id = $stmt->insert_id;
        $stmt->close();

        Response::success(['id' => (int) $id], 'Thank you, ' . $firstName . '! Your message has been sent successfully.');
    }

    /** GET /api/public/events — full published events feed. */
    public function eventsList(): void {
        $this->requireGet();
        header('Cache-Control: public, max-age=120, stale-while-revalidate=300');

        $website = getWebsiteConnection();
        $items = [];
        if ($website instanceof mysqli) {
            // Use the richer cms_events table when populated; fall back to legacy events.
            $result = @$website->query(
                "SELECT id, title, slug, description, short_description, event_date, event_time, location,
                        event_type, image_url, registration_url
                 FROM cms_events WHERE is_published = 1
                 ORDER BY event_date DESC, id DESC LIMIT 50"
            );
            if ($result && $result->num_rows > 0) {
                while ($row = $result->fetch_assoc()) {
                    $items[] = [
                        'id' => (int) $row['id'],
                        'title' => (string) $row['title'],
                        'slug' => $row['slug'] !== null ? (string) $row['slug'] : null,
                        'description' => $row['description'] !== null ? (string) $row['description'] : null,
                        'shortDescription' => $row['short_description'] !== null ? (string) $row['short_description'] : null,
                        'eventDate' => $row['event_date'] !== null ? (string) $row['event_date'] : null,
                        'eventTime' => $this->formatTime($row['event_time']),
                        'location' => $row['location'] !== null ? (string) $row['location'] : null,
                        'eventType' => $row['event_type'] !== null ? (string) $row['event_type'] : null,
                        'imageUrl' => $this->mediaUrl($row['image_url']),
                        'registrationUrl' => $this->mediaUrl($row['registration_url']),
                    ];
                }
            }
        }

        Response::success(['events' => $items], 'Events loaded');
    }

    /** GET /api/public/testimonials — full published testimonials. */
    public function testimonialsList(): void {
        $this->requireGet();
        header('Cache-Control: public, max-age=300, stale-while-revalidate=600');

        $website = getWebsiteConnection();
        $items = [];
        if ($website instanceof mysqli) {
            $result = @$website->query(
                "SELECT id, author_name, author_title, author_image, author_role, content, rating
                 FROM cms_testimonials WHERE is_published = 1
                 ORDER BY is_featured DESC, sort_order ASC, id ASC LIMIT 50"
            );
            if ($result) {
                while ($row = $result->fetch_assoc()) {
                    $items[] = [
                        'id' => (int) $row['id'],
                        'name' => (string) $row['author_name'],
                        'title' => $row['author_title'] !== null ? (string) $row['author_title'] : null,
                        'role' => $row['author_role'] !== null ? (string) $row['author_role'] : null,
                        'content' => (string) $row['content'],
                        'rating' => $row['rating'] !== null ? (int) $row['rating'] : null,
                        'image' => $this->mediaUrl($row['author_image']),
                    ];
                }
            }
        }
        Response::success(['testimonials' => $items], 'Testimonials loaded');
    }

    /** GET /api/public/faqs — published frequently asked questions. */
    public function faqs(): void {
        $this->requireGet();
        header('Cache-Control: public, max-age=300, stale-while-revalidate=600');

        $website = getWebsiteConnection();
        $items = [];
        if ($website instanceof mysqli) {
            $result = @$website->query(
                "SELECT id, question, answer FROM cms_faqs WHERE is_published = 1
                 ORDER BY sort_order ASC, id ASC LIMIT 50"
            );
            if ($result) {
                while ($row = $result->fetch_assoc()) {
                    $items[] = [
                        'id' => (int) $row['id'],
                        'question' => (string) $row['question'],
                        'answer' => (string) $row['answer'],
                    ];
                }
            }
        }
        Response::success(['faqs' => $items], 'FAQs loaded');
    }

    /** GET /api/public/social — active social links. */
    public function social(): void {
        $this->requireGet();
        header('Cache-Control: public, max-age=600, stale-while-revalidate=1200');

        $website = getWebsiteConnection();
        $items = [];
        if ($website instanceof mysqli) {
            $result = @$website->query(
                "SELECT platform, url FROM cms_social_links WHERE is_active = 1
                 ORDER BY sort_order ASC, id ASC"
            );
            if ($result) {
                while ($row = $result->fetch_assoc()) {
                    $items[] = [
                        'platform' => (string) $row['platform'],
                        'url' => (string) $row['url'],
                    ];
                }
            }
        }
        Response::success(['social' => $items], 'Social links loaded');
    }

    /** GET /api/public/page?slug=about — CMS page hero metadata. */
    public function page(): void {
        $this->requireGet();
        $slug = isset($_GET['slug']) ? preg_replace('/[^a-z0-9_-]/i', '', (string) $_GET['slug']) : '';
        if ($slug === '') {
            Response::error('A page slug is required', 400);
        }

        $website = getWebsiteConnection();
        $page = null;
        if ($website instanceof mysqli) {
            $stmt = $website->prepare(
                "SELECT slug, title, subtitle, hero_title, hero_subtitle, hero_image
                 FROM cms_pages WHERE slug = ? AND is_published = 1 LIMIT 1"
            );
            if ($stmt) {
                $stmt->bind_param('s', $slug);
                if ($stmt->execute()) {
                    $row = $stmt->get_result()->fetch_assoc();
                    if ($row) {
                        $page = [
                            'slug' => (string) $row['slug'],
                            'title' => (string) $row['title'],
                            'subtitle' => $row['subtitle'] !== null ? (string) $row['subtitle'] : null,
                            'heroTitle' => $row['hero_title'] !== null ? (string) $row['hero_title'] : null,
                            'heroSubtitle' => $row['hero_subtitle'] !== null ? (string) $row['hero_subtitle'] : null,
                            'heroImage' => $this->mediaUrl($row['hero_image']),
                        ];
                    }
                }
                $stmt->close();
            }
        }

        if ($page === null) {
            Response::notFound('Page not found');
        }
        Response::success(['page' => $page], 'Page loaded');
    }

    private function requireGet(): void {
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
            Response::methodNotAllowed('GET');
        }
    }

    private function stats($system, $website = null): array {
        $stats = [
            'students' => 162,
            'staff' => 33,
            'programs' => 6,
            'practicum' => 6,
            'years' => 15,
            'graduates' => 3000,
        ];

        if ($system instanceof mysqli) {
            $students = $this->count($system, "SELECT COUNT(*) AS c FROM students WHERE status IN ('Active','active','enrolled','Enrolled')");
            if ($students > 0) {
                $stats['students'] = $students;
            }

            $staff = $this->count($system, "SELECT COUNT(*) AS c FROM staff WHERE status = 'Active'");
            if ($staff > 0) {
                $stats['staff'] = $staff;
            }
        }

        // The public catalogue is the authoritative list of offered programmes.
        if ($website instanceof mysqli) {
            $programs = $this->count($website, "SELECT COUNT(DISTINCT program_code) AS c FROM programs WHERE is_active = 1 AND LOWER(COALESCE(program_type, '')) NOT LIKE '%degree%' AND LOWER(program_name) NOT LIKE '%bachelor%' AND LOWER(program_code) <> 'bnm'");
            if ($programs > 0) {
                $stats['programs'] = $programs;
            }
        }

        return $stats;
    }

    private function events($website): array {
        if (!$website instanceof mysqli) {
            return [];
        }

        $result = @$website->query(
            "SELECT id, title, slug, description, short_description, event_date, event_time, location,
                    event_type, image_url, registration_url
             FROM cms_events
             WHERE is_published = 1
             ORDER BY event_date ASC, id ASC
             LIMIT 3"
        );

        if (!$result) {
            error_log('[API public/home] events: ' . $website->error);
            return [];
        }

        $events = [];
        while ($row = $result->fetch_assoc()) {
            $events[] = [
                'id' => (int) $row['id'],
                'title' => (string) $row['title'],
                'slug' => $row['slug'] !== null ? (string) $row['slug'] : null,
                'description' => $row['description'] !== null ? (string) $row['description'] : null,
                'shortDescription' => $row['short_description'] !== null ? (string) $row['short_description'] : null,
                'eventDate' => $row['event_date'] !== null ? (string) $row['event_date'] : null,
                'eventTime' => $this->formatTime($row['event_time']),
                'location' => $row['location'] !== null ? (string) $row['location'] : null,
                'eventType' => $row['event_type'] !== null ? (string) $row['event_type'] : null,
                'imageUrl' => $this->mediaUrl($row['image_url']),
                'registrationUrl' => $this->mediaUrl($row['registration_url']),
            ];
        }

        return $events;
    }

    private function testimonials($website): array {
        if (!$website instanceof mysqli) {
            return [];
        }

        $result = @$website->query(
            "SELECT id, author_name, author_title, author_image, author_role, content, rating
             FROM cms_testimonials
             WHERE is_published = 1
             ORDER BY is_featured DESC, sort_order ASC, id ASC
             LIMIT 4"
        );

        if (!$result) {
            error_log('[API public/home] testimonials: ' . $website->error);
            return [];
        }

        $items = [];
        while ($row = $result->fetch_assoc()) {
            $items[] = [
                'id' => (int) $row['id'],
                'name' => (string) $row['author_name'],
                'title' => $row['author_title'] !== null ? (string) $row['author_title'] : null,
                'role' => $row['author_role'] !== null ? (string) $row['author_role'] : null,
                'content' => (string) $row['content'],
                'rating' => $row['rating'] !== null ? (int) $row['rating'] : null,
                'image' => $this->mediaUrl($row['author_image']),
            ];
        }

        return $items;
    }

    private function news($website, $system, int $limit = 3): array {
        if (!$website instanceof mysqli) {
            return [];
        }
        $limit = max(1, min($limit, 100));

        $result = @$website->query(
            "SELECT id, title, slug, excerpt, summary, featured_image, author_name, published_at
             FROM news
             WHERE status = 'published'
             ORDER BY published_at DESC, id DESC
             LIMIT $limit"
        );

        $items = [];
        if ($result) {
            while ($row = $result->fetch_assoc()) {
                $excerpt = trim((string) ($row['excerpt'] ?: $row['summary'] ?: ''));
                $items[] = [
                    'id' => (int) $row['id'],
                    'title' => (string) $row['title'],
                    'slug' => $row['slug'] !== null ? (string) $row['slug'] : null,
                    'excerpt' => $excerpt !== '' ? $excerpt : null,
                    'featuredImage' => $this->mediaUrl($row['featured_image']),
                    'authorName' => $row['author_name'] !== null ? (string) $row['author_name'] : null,
                    'publishedAt' => $row['published_at'] !== null ? (string) $row['published_at'] : null,
                    'source' => 'website',
                ];
            }
        } else {
            error_log('[API public/home] news: ' . $website->error);
        }

        if ($items || !$system instanceof mysqli) {
            return $items;
        }

        $fallback = @$system->query(
            "SELECT id, title, slug, excerpt, content, featured_image, published_at
             FROM director_news
             WHERE status = 'published'
             ORDER BY published_at DESC, created_at DESC
             LIMIT $limit"
        );

        if (!$fallback) {
            return [];
        }

        while ($row = $fallback->fetch_assoc()) {
            $excerpt = trim((string) ($row['excerpt'] ?? ''));
            if ($excerpt === '' && !empty($row['content'])) {
                $excerpt = mb_strimwidth(trim(strip_tags((string) $row['content'])), 0, 180, '…');
            }
            $items[] = [
                'id' => (int) $row['id'],
                'title' => (string) $row['title'],
                'slug' => $row['slug'] !== null ? (string) $row['slug'] : null,
                'excerpt' => $excerpt !== '' ? $excerpt : null,
                'featuredImage' => $this->mediaUrl($row['featured_image']),
                'authorName' => null,
                'publishedAt' => $row['published_at'] !== null ? (string) $row['published_at'] : null,
                'source' => 'director',
            ];
        }

        return $items;
    }

    private function count(mysqli $conn, string $sql): int {
        $result = @$conn->query($sql);
        if (!$result) {
            return 0;
        }
        $row = $result->fetch_assoc();
        return $row ? (int) $row['c'] : 0;
    }

    private function formatTime($value): ?string {
        if ($value === null || $value === '') {
            return null;
        }
        $timestamp = strtotime((string) $value);
        return $timestamp ? date('g:i A', $timestamp) : (string) $value;
    }

    private function mediaUrl($path): ?string {
        if ($path === null || trim((string) $path) === '') {
            return null;
        }

        $path = trim((string) $path);
        if (preg_match('#^(https?:)?//#i', $path) || str_starts_with($path, '/')) {
            return $path;
        }

        $base = $this->basePath();
        return ($base === '' ? '' : $base) . '/' . ltrim($path, '/');
    }

    private function basePath(): string {
        $script = str_replace('\\', '/', $_SERVER['SCRIPT_NAME'] ?? '/api/index.php');
        $base = rtrim(str_replace('\\', '/', dirname($script)), '/');
        if (substr($base, -4) === '/api') {
            $base = substr($base, 0, -4);
        }
        return $base === '.' ? '' : $base;
    }
}
