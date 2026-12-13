<?php
/**
 * ============================================================================
 * TADRIBUL LUGHAH — SECURE CPANEL BACKEND API & AUTHENTICATION GATEWAY
 * ============================================================================
 */
define('TL_API_INTERNAL', true);
define('TL_SUPERADMIN_EMAIL', 'mazharhajid@gmail.com');

// 1. Strict Origin / CORS Policy (Same-Origin + Localhost Dev Only)
$requestOrigin = $_SERVER['HTTP_ORIGIN'] ?? '';
$serverHost = strtolower(preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''));
$allowedOrigin = '';

if ($requestOrigin !== '') {
    $parsedOrigin = parse_url($requestOrigin);
    $originHost = strtolower($parsedOrigin['host'] ?? '');
    if (
        ($originHost !== '' && $originHost === $serverHost) ||
        $originHost === 'localhost' ||
        $originHost === '127.0.0.1'
    ) {
        $allowedOrigin = $requestOrigin;
    }
}

if ($allowedOrigin !== '') {
    header("Access-Control-Allow-Origin: " . $allowedOrigin);
    header("Access-Control-Allow-Credentials: true");
    header("Vary: Origin");
}
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-cache, no-store, must-revalidate");
header("Pragma: no-cache");
header("Expires: 0");
header("X-Content-Type-Options: nosniff");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// 2. CSRF Defense: Verify Origin/Referer on State-Changing Requests
if ($_SERVER['REQUEST_METHOD'] === 'POST' || $_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $checkHeader = $requestOrigin !== '' ? $requestOrigin : ($_SERVER['HTTP_REFERER'] ?? '');
    if ($checkHeader !== '' && $serverHost !== '') {
        $chkHost = strtolower(parse_url($checkHeader, PHP_URL_HOST) ?? '');
        if (
            $chkHost !== '' &&
            $chkHost !== $serverHost &&
            $chkHost !== 'localhost' &&
            $chkHost !== '127.0.0.1'
        ) {
            http_response_code(403);
            echo json_encode([
                "status" => "error",
                "message" => "Permintaan lintas situs (cross-origin) ditolak demi keamanan."
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }
    }
}

// ============================================================================
// PRIVATE STORAGE RESOLUTION & AUTOMATIC LIVE DATA MIGRATION
// ============================================================================
function getPrivateStorageDir(): string {
    static $resolvedDir = null;
    if ($resolvedDir !== null) {
        return $resolvedDir;
    }

    // Prioritas 1: Di luar public_html (1 level di atas web root)
    $outsideRoot = dirname(__DIR__) . DIRECTORY_SEPARATOR . '.tadribul_lughah_data';
    if (@is_dir($outsideRoot) || @mkdir($outsideRoot, 0700, true)) {
        if (@is_writable($outsideRoot)) {
            $resolvedDir = $outsideRoot;
            return $resolvedDir;
        }
    }

    // Prioritas 2: Fallback folder tersembunyi dengan proteksi ketat .htaccess (bila open_basedir aktif)
    $insideProtected = __DIR__ . DIRECTORY_SEPARATOR . '.tl_private_data';
    if (!@is_dir($insideProtected)) {
        @mkdir($insideProtected, 0700, true);
    }
    $htFile = $insideProtected . DIRECTORY_SEPARATOR . '.htaccess';
    if (!file_exists($htFile)) {
        @file_put_contents(
            $htFile,
            "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n"
        );
    }
    $idxFile = $insideProtected . DIRECTORY_SEPARATOR . 'index.php';
    if (!file_exists($idxFile)) {
        @file_put_contents($idxFile, "<?php http_response_code(403); exit('Forbidden');");
    }

    $resolvedDir = $insideProtected;
    return $resolvedDir;
}

/**
 * Mengembalikan path file JSON di storage privat, serta memigrasikan otomatis
 * data live lama yang masih berada di public_html/ agar tidak ada data hilang.
 */
function resolveStorageFile(string $filename): string {
    $safeName = basename($filename);
    $privateDir = getPrivateStorageDir();
    $privatePath = $privateDir . DIRECTORY_SEPARATOR . $safeName;
    $legacyPublicPath = __DIR__ . DIRECTORY_SEPARATOR . $safeName;

    if (!file_exists($privatePath) && file_exists($legacyPublicPath)) {
        $legacyContent = @file_get_contents($legacyPublicPath);
        if ($legacyContent !== false) {
            if (@file_put_contents($privatePath, $legacyContent, LOCK_EX) !== false) {
                @chmod($privatePath, 0600);
                // Hapus salinan sensitif dari public_html setelah berhasil dipindahkan ke folder privat
                $sensitiveFiles = [
                    'student_accounts.json',
                    'registrations.json',
                    'finance_expenses.json',
                    'quiz_scores.json',
                    'attendance.json',
                    'mutolaah_progress.json',
                    'tadribat_progress.json'
                ];
                if (in_array($safeName, $sensitiveFiles, true)) {
                    @unlink($legacyPublicPath);
                }
            }
        }
    }

    return $privatePath;
}

// ============================================================================
// ATOMIC FILE LOCKING (FLOCK) — MENCEGAH RACE CONDITION / LOST UPDATE
// ============================================================================
function readJsonFileSafe(string $filePath): array {
    if (!file_exists($filePath)) {
        return [];
    }
    $fp = @fopen($filePath, 'rb');
    if (!$fp) {
        return [];
    }
    @flock($fp, LOCK_SH);
    $raw = stream_get_contents($fp);
    @flock($fp, LOCK_UN);
    @fclose($fp);

    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function mutateJsonFileLocked(string $filePath, callable $mutator) {
    $lockPath = $filePath . '.lock';
    $lockFp = @fopen($lockPath, 'c+');
    if ($lockFp) {
        @flock($lockFp, LOCK_EX);
    }

    try {
        $existing = [];
        if (file_exists($filePath)) {
            $raw = @file_get_contents($filePath);
            if ($raw !== false && trim($raw) !== '') {
                $decoded = json_decode($raw, true);
                if (is_array($decoded)) {
                    $existing = $decoded;
                }
            }
        }

        [$nextData, $result] = $mutator($existing);

        if ($nextData !== null && is_array($nextData)) {
            $encoded = json_encode($nextData, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
            $tmpFile = $filePath . '.tmp.' . bin2hex(random_bytes(4));
            if (@file_put_contents($tmpFile, $encoded, LOCK_EX) !== false) {
                @chmod($tmpFile, 0600);
                if (!@rename($tmpFile, $filePath)) {
                    @file_put_contents($filePath, $encoded, LOCK_EX);
                    @unlink($tmpFile);
                }
            } else {
                @file_put_contents($filePath, $encoded, LOCK_EX);
            }
        }

        return $result;
    } finally {
        if ($lockFp) {
            @flock($lockFp, LOCK_UN);
            @fclose($lockFp);
        }
    }
}

// ============================================================================
// CRYPTOGRAPHIC PASSWORD HASHING & SIGNED SESSION TOKENS
// ============================================================================
function base64UrlEncode(string $data): string {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64UrlDecode(string $data): string {
    $remainder = strlen($data) % 4;
    if ($remainder > 0) {
        $data .= str_repeat('=', 4 - $remainder);
    }
    return (string)base64_decode(strtr($data, '-_', '+/'));
}

function getServerSecretKey(): string {
    $secretFile = getPrivateStorageDir() . DIRECTORY_SEPARATOR . 'server_secret.key';
    if (file_exists($secretFile)) {
        $key = trim((string)@file_get_contents($secretFile));
        if (strlen($key) >= 64) {
            return $key;
        }
    }
    $newKey = bin2hex(random_bytes(32));
    @file_put_contents($secretFile, $newKey, LOCK_EX);
    @chmod($secretFile, 0600);
    return $newKey;
}

/**
 * Mendukung verifikasi hash Bcrypt/Argon2 bawaan PHP DAN PBKDF2-HMAC-SHA256
 * yang dihasilkan dari script CLI Node.js (npm run set-admin-password).
 */
function verifyStoredPasswordHash(string $plainPassword, string $storedHash): bool {
    if ($storedHash === '' || $plainPassword === '') {
        return false;
    }
    if (strpos($storedHash, 'pbkdf2$sha256$') === 0) {
        $parts = explode('$', $storedHash);
        if (count($parts) !== 5) {
            return false;
        }
        $iterations = (int)$parts[2];
        $saltHex = $parts[3];
        $expectedHex = $parts[4];
        if ($iterations < 10000 || $saltHex === '' || $expectedHex === '') {
            return false;
        }
        $saltBin = @hex2bin($saltHex);
        if ($saltBin === false) {
            return false;
        }
        $computedHex = hash_pbkdf2('sha256', $plainPassword, $saltBin, $iterations, 64, false);
        return hash_equals(strtolower($expectedHex), strtolower($computedHex));
    }
    return password_verify($plainPassword, $storedHash);
}

function getSuperadminAuthConfig(): array {
    $authFile = resolveStorageFile('superadmin_auth.json');
    $saved = readJsonFileSafe($authFile);
    if (!empty($saved['passwordHash']) && is_string($saved['passwordHash'])) {
        return [
            'passwordHash' => $saved['passwordHash'],
            'pwdVer' => (int)($saved['pwdVer'] ?? 1),
            'source' => 'private_storage'
        ];
    }

    $seedPhp = __DIR__ . DIRECTORY_SEPARATOR . 'superadmin_hash.php';
    if (file_exists($seedPhp)) {
        $seed = include $seedPhp;
        if (is_array($seed) && !empty($seed['passwordHash']) && is_string($seed['passwordHash'])) {
            return [
                'passwordHash' => trim($seed['passwordHash']),
                'pwdVer' => 1,
                'source' => 'seed_php'
            ];
        }
    }

    return [
        'passwordHash' => '',
        'pwdVer' => 1,
        'source' => 'unconfigured'
    ];
}

function issueSignedAuthToken(array $claims, int $ttlSeconds): string {
    $now = time();
    $payload = array_merge($claims, [
        'iat' => $now,
        'exp' => $now + $ttlSeconds
    ]);
    $payloadB64 = base64UrlEncode(json_encode($payload, JSON_UNESCAPED_UNICODE));
    $sigB64 = base64UrlEncode(hash_hmac('sha256', $payloadB64, getServerSecretKey(), true));
    return $payloadB64 . '.' . $sigB64;
}

function setAuthCookie(string $token, int $ttlSeconds): void {
    $isHttps =
        (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ||
        (strtolower($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');

    if (PHP_VERSION_ID >= 70300) {
        setcookie('tl_auth_token', $token, [
            'expires' => $ttlSeconds > 0 ? time() + $ttlSeconds : time() - 3600,
            'path' => '/',
            'secure' => $isHttps,
            'httponly' => true,
            'samesite' => 'Lax'
        ]);
    } else {
        setcookie(
            'tl_auth_token',
            $token,
            $ttlSeconds > 0 ? time() + $ttlSeconds : time() - 3600,
            '/; samesite=Lax',
            '',
            $isHttps,
            true
        );
    }
}

function getAuthenticatedSession(): ?array {
    $token = '';
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (preg_match('/^Bearer\s+([A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+)$/i', trim($authHeader), $m)) {
        $token = $m[1];
    } elseif (!empty($_COOKIE['tl_auth_token'])) {
        $token = trim((string)$_COOKIE['tl_auth_token']);
    }

    if ($token === '' || strpos($token, '.') === false) {
        return null;
    }

    [$payloadB64, $sigB64] = explode('.', $token, 2);
    $expectedSig = base64UrlEncode(hash_hmac('sha256', $payloadB64, getServerSecretKey(), true));
    if (!hash_equals($expectedSig, $sigB64)) {
        return null;
    }

    $claims = json_decode(base64UrlDecode($payloadB64), true);
    if (!is_array($claims)) {
        return null;
    }
    if (empty($claims['exp']) || (int)$claims['exp'] < time()) {
        return null;
    }

    $role = $claims['role'] ?? '';
    if ($role === 'superadmin') {
        $cfg = getSuperadminAuthConfig();
        if ((int)($claims['pwdVer'] ?? 1) !== (int)$cfg['pwdVer']) {
            return null;
        }
        return [
            'role' => 'superadmin',
            'email' => TL_SUPERADMIN_EMAIL,
            'regNo' => 'SUPERADMIN'
        ];
    }

    if ($role === 'student') {
        return [
            'role' => 'student',
            'email' => strtolower(trim((string)($claims['email'] ?? ''))),
            'regNo' => strtoupper(trim((string)($claims['regNo'] ?? '')))
        ];
    }

    return null;
}

// ============================================================================
// BRUTE-FORCE RATE LIMITER (PER IP ADDRESS)
// ============================================================================
function checkAndRecordRateLimit(string $bucket, bool $recordFailure = false, bool $resetOnSuccess = false): bool {
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $key = hash('sha256', $bucket . '|' . $ip);
    $rlFile = resolveStorageFile('auth_ratelimit.json');
    $windowSec = 900; // 15 menit
    $maxAttempts = 8;
    $now = time();

    return mutateJsonFileLocked($rlFile, function (array $state) use ($key, $now, $windowSec, $maxAttempts, $recordFailure, $resetOnSuccess) {
        foreach ($state as $k => $entry) {
            if (!is_array($entry) || ($now - (int)($entry['firstAt'] ?? 0)) > $windowSec) {
                unset($state[$k]);
            }
        }

        if ($resetOnSuccess) {
            unset($state[$key]);
            return [$state, true];
        }

        $current = $state[$key] ?? ['count' => 0, 'firstAt' => $now];
        if ((int)$current['count'] >= $maxAttempts) {
            return [null, false];
        }

        if ($recordFailure) {
            $current['count'] = (int)$current['count'] + 1;
            $state[$key] = $current;
            return [$state, (int)$current['count'] <= $maxAttempts];
        }

        return [$state, true];
    });
}

// ============================================================================
// STUDENT ACCOUNTS DEFAULT SEEDING & AUTO-MIGRATION TO PASSWORD HASH
// ============================================================================
function getDefaultDemoAccountsSeed(): array {
    return [
        'TL-2026-8419' => [
            'registrationNumber' => 'TL-2026-8419',
            'fullName' => 'Rizky Pratama Wijaya',
            'gender' => 'Laki-laki',
            'email' => 'rizky.wijaya@alumni.ui.ac.id',
            'whatsapp' => '0812-8841-9023',
            'city' => 'Depok',
            'occupation' => 'Peneliti & Dosen Muda',
            'password' => 'TL-2026-8419',
            'enrolledProgramIds' => ['tl-level-2'],
            'enrolledRegistrationNumbers' => ['TL-2026-8419'],
            'completedModuleKeys' => ['tl-level-2-0'],
            'createdAt' => '08 November 2026, 09:40 WIB'
        ],
        'TL-2026-8452' => [
            'registrationNumber' => 'TL-2026-8452',
            'fullName' => 'Siti Aisyah Nurhaliza',
            'gender' => 'Perempuan',
            'email' => 'aisyah.nurhaliza@gmail.com',
            'whatsapp' => '0813-9201-4418',
            'city' => 'Jakarta Selatan',
            'occupation' => 'Dokter Umum',
            'password' => 'TL-2026-8452',
            'enrolledProgramIds' => ['tl-level-1'],
            'enrolledRegistrationNumbers' => ['TL-2026-8452', 'TL-2026-8453'],
            'completedModuleKeys' => [
                'tl-level-1-0', 'tl-level-1-1', 'tl-level-1-2', 'tl-level-1-3',
                'tl-level-1-4', 'tl-level-1-5', 'tl-level-1-6', 'tl-level-1-7',
                'tl-level-1-8', 'tl-level-1-9', 'tl-level-1-10', 'tl-level-1-11'
            ],
            'quizScores' => [
                'tl-level-1-pekan-1' => 100,
                'tl-level-1-pekan-2' => 95,
                'tl-level-1-pekan-3' => 90,
                'tl-level-1-pekan-4' => 95,
                'tl-level-1-pekan-5' => 100,
                'tl-level-1-pekan-6' => 92,
                'tl-level-1-pekan-7' => 88,
                'tl-level-1-pekan-8' => 96,
                'tl-level-1-pekan-9' => 94,
                'tl-level-1-pekan-10' => 98,
                'tl-level-1-pekan-11' => 90,
                'tl-level-1-pekan-12' => 95
            ],
            'createdAt' => '01 Oktober 2026, 14:15 WIB'
        ],
        'TL-2026-8477' => [
            'registrationNumber' => 'TL-2026-8477',
            'fullName' => 'Muhammad Farhan Al-Farisi',
            'gender' => 'Laki-laki',
            'email' => 'farhan.alfarisi@ugm.ac.id',
            'whatsapp' => '0857-2109-3381',
            'city' => 'Yogyakarta',
            'occupation' => 'Mahasiswa S2',
            'password' => 'TL-2026-8477',
            'enrolledProgramIds' => ['tl-level-4'],
            'enrolledRegistrationNumbers' => ['TL-2026-8477'],
            'completedModuleKeys' => ['tl-level-4-0'],
            'createdAt' => '08 November 2026, 18:20 WIB'
        ],
        'TL-2026-8511' => [
            'registrationNumber' => 'TL-2026-8511',
            'fullName' => 'Ahmad Fauzan Hidayat',
            'gender' => 'Laki-laki',
            'email' => 'fauzan.hidayat@gmail.com',
            'whatsapp' => '0812-9876-5432',
            'city' => 'Bogor',
            'occupation' => 'Karyawan Swasta',
            'password' => 'TL-2026-8511',
            'enrolledProgramIds' => [],
            'enrolledRegistrationNumbers' => [],
            'completedModuleKeys' => [],
            'createdAt' => '11 November 2026, 20:15 WIB'
        ],
        'TL-2026-8512' => [
            'registrationNumber' => 'TL-2026-8512',
            'fullName' => 'Nurul Khadijah',
            'gender' => 'Perempuan',
            'email' => 'nurul.khadijah@yahoo.com',
            'whatsapp' => '0856-7890-1234',
            'city' => 'Semarang',
            'occupation' => 'Guru Madrasah',
            'password' => 'TL-2026-8512',
            'enrolledProgramIds' => [],
            'enrolledRegistrationNumbers' => [],
            'completedModuleKeys' => [],
            'createdAt' => '12 November 2026, 06:45 WIB'
        ]
    ];
}

function loadAndUpgradeStudentAccounts(): array {
    $accFile = resolveStorageFile('student_accounts.json');
    return mutateJsonFileLocked($accFile, function (array $existing) {
        $changed = false;
        $deletedMeta = isset($existing['__deleted_keys']) && is_array($existing['__deleted_keys'])
            ? $existing['__deleted_keys']
            : [];

        // Seed akun demo bawaan bila belum ada dan belum pernah dihapus Superadmin
        foreach (getDefaultDemoAccountsSeed() as $regKey => $demo) {
            $emailLower = strtolower($demo['email']);
            if (
                !isset($existing[$regKey]) &&
                !in_array(strtolower($regKey), $deletedMeta, true) &&
                !in_array($emailLower, $deletedMeta, true)
            ) {
                $demoCopy = $demo;
                $demoCopy['passwordHash'] = password_hash($demo['password'], PASSWORD_BCRYPT);
                unset($demoCopy['password']);
                $existing[$regKey] = $demoCopy;
                $changed = true;
            }
        }

        // Upgrade otomatis semua plaintext password lama ke passwordHash Bcrypt
        foreach ($existing as $k => $acc) {
            if ($k === '__deleted_keys' || !is_array($acc)) {
                continue;
            }
            if (!empty($acc['password']) && is_string($acc['password'])) {
                if (empty($acc['passwordHash'])) {
                    $acc['passwordHash'] = password_hash($acc['password'], PASSWORD_BCRYPT);
                }
                unset($acc['password']);
                $existing[$k] = $acc;
                $changed = true;
            }
        }

        return [$changed ? $existing : null, $existing];
    });
}

function sanitizeAccountForOutput(array $acc): array {
    unset($acc['password'], $acc['passwordHash']);
    return $acc;
}

function isRecordOwnedByStudent(array $item, string $keyStr, array $session): bool {
    $sEmail = strtolower(trim($session['email'] ?? ''));
    $sReg = strtoupper(trim($session['regNo'] ?? ''));
    if ($sEmail === '' && $sReg === '') {
        return false;
    }

    $keyLower = strtolower($keyStr);
    $keyUpper = strtoupper($keyStr);

    if ($sEmail !== '' && ($keyLower === $sEmail || strpos($keyLower, $sEmail) !== false)) {
        return true;
    }
    if ($sReg !== '' && ($keyUpper === $sReg || strpos($keyUpper, $sReg) !== false)) {
        return true;
    }

    $itemEmail = strtolower(trim((string)($item['email'] ?? $item['user'] ?? '')));
    $itemReg = strtoupper(trim((string)($item['registrationNumber'] ?? $item['user'] ?? '')));
    if ($sEmail !== '' && $itemEmail === $sEmail) {
        return true;
    }
    if ($sReg !== '' && $itemReg === $sReg) {
        return true;
    }

    if (!empty($item['enrolledRegistrationNumbers']) && is_array($item['enrolledRegistrationNumbers'])) {
        foreach ($item['enrolledRegistrationNumbers'] as $rn) {
            if (strtoupper(trim((string)$rn)) === $sReg) {
                return true;
            }
        }
    }

    return false;
}

function requireAuthRole(?array $session, bool $superadminOnly = false): void {
    if ($session === null) {
        http_response_code(401);
        echo json_encode([
            "status" => "error",
            "code" => "UNAUTHORIZED",
            "message" => "Sesi login diperlukan atau telah berakhir. Silakan masuk kembali."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }
    if ($superadminOnly && ($session['role'] ?? '') !== 'superadmin') {
        http_response_code(403);
        echo json_encode([
            "status" => "error",
            "code" => "FORBIDDEN",
            "message" => "Akses ditolak: tindakan ini khusus Superadmin resmi."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }
}

// ============================================================================
// DEDICATED AUTHENTICATION ENDPOINTS (?action=auth_*)
// ============================================================================
$rawBodyInput = ($_SERVER['REQUEST_METHOD'] === 'POST' || $_SERVER['REQUEST_METHOD'] === 'DELETE')
    ? (string)file_get_contents('php://input')
    : '';
$parsedBody = $rawBodyInput !== '' ? json_decode($rawBodyInput, true) : null;
$reqAction = trim((string)($_GET['action'] ?? (is_array($parsedBody) ? ($parsedBody['action'] ?? '') : '')));
$currentSession = getAuthenticatedSession();

if ($reqAction === 'auth_verify') {
    $cfg = getSuperadminAuthConfig();
    echo json_encode([
        "status" => "ok",
        "authenticated" => $currentSession !== null,
        "session" => $currentSession,
        "superadminConfigured" => $cfg['passwordHash'] !== ''
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($reqAction === 'auth_logout') {
    setAuthCookie('', -3600);
    echo json_encode(["status" => "ok", "message" => "Sesi berhasil diakhiri."], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($reqAction === 'auth_superadmin_setup' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!checkAndRecordRateLimit('superadmin_setup')) {
        http_response_code(429);
        echo json_encode([
            "status" => "error",
            "message" => "Terlalu banyak percobaan. Silakan tunggu 15 menit."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $email = strtolower(trim((string)($parsedBody['email'] ?? '')));
    $newPassword = trim((string)($parsedBody['password'] ?? ''));

    if ($email !== strtolower(TL_SUPERADMIN_EMAIL)) {
        checkAndRecordRateLimit('superadmin_setup', true);
        http_response_code(403);
        echo json_encode([
            "status" => "error",
            "message" => "Akses ditolak: Email tidak terdaftar sebagai Superadmin resmi."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    if (strlen($newPassword) < 8) {
        http_response_code(400);
        echo json_encode([
            "status" => "error",
            "message" => "Kata sandi Superadmin minimal harus terdiri dari 8 karakter."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // Cek juga seed_php bila sudah pernah disetel lewat CLI
    $seedCfg = getSuperadminAuthConfig();
    if ($seedCfg['passwordHash'] !== '') {
        http_response_code(403);
        echo json_encode([
            "status" => "error",
            "code" => "ALREADY_CONFIGURED",
            "message" => "Kata sandi Superadmin sudah pernah dibuat dan dikunci. Silakan masuk menggunakan kata sandi Anda."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $authFile = resolveStorageFile('superadmin_auth.json');
    $setupResult = mutateJsonFileLocked($authFile, function (array $st) use ($newPassword) {
        if (!empty($st['passwordHash']) && is_string($st['passwordHash'])) {
            return [null, ['ok' => false]];
        }
        $st['email'] = TL_SUPERADMIN_EMAIL;
        $st['passwordHash'] = password_hash($newPassword, PASSWORD_BCRYPT, ['cost' => 12]);
        $st['pwdVer'] = 1;
        $st['createdAt'] = gmdate('c');
        $st['updatedAt'] = gmdate('c');
        return [$st, ['ok' => true, 'pwdVer' => 1]];
    });

    if (empty($setupResult['ok'])) {
        http_response_code(403);
        echo json_encode([
            "status" => "error",
            "code" => "ALREADY_CONFIGURED",
            "message" => "Kata sandi Superadmin sudah pernah dibuat dan dikunci. Silakan masuk menggunakan kata sandi Anda."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    checkAndRecordRateLimit('superadmin_setup', false, true);

    $ttl = 12 * 3600;
    $token = issueSignedAuthToken([
        'role' => 'superadmin',
        'email' => TL_SUPERADMIN_EMAIL,
        'pwdVer' => 1
    ], $ttl);
    setAuthCookie($token, $ttl);

    echo json_encode([
        "status" => "ok",
        "role" => "superadmin",
        "email" => TL_SUPERADMIN_EMAIL,
        "token" => $token,
        "expiresIn" => $ttl,
        "message" => "Kata sandi Superadmin berhasil dibuat dan dikunci di server."
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($reqAction === 'auth_superadmin_login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!checkAndRecordRateLimit('superadmin_login')) {
        http_response_code(429);
        echo json_encode([
            "status" => "error",
            "message" => "Terlalu banyak percobaan login gagal. Silakan tunggu 15 menit."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $email = strtolower(trim((string)($parsedBody['email'] ?? '')));
    $password = (string)($parsedBody['password'] ?? '');

    if ($email !== strtolower(TL_SUPERADMIN_EMAIL)) {
        checkAndRecordRateLimit('superadmin_login', true);
        http_response_code(401);
        echo json_encode([
            "status" => "error",
            "message" => "Email atau kata sandi Superadmin tidak sesuai."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $cfg = getSuperadminAuthConfig();
    if ($cfg['passwordHash'] === '') {
        http_response_code(503);
        echo json_encode([
            "status" => "error",
            "code" => "SUPERADMIN_UNCONFIGURED",
            "message" => "Kata sandi Superadmin belum disetel di server. Jalankan `npm run set-admin-password` di terminal lokal lalu deploy, atau isi GitHub Secret SUPERADMIN_PASSWORD."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    if (!verifyStoredPasswordHash($password, $cfg['passwordHash'])) {
        checkAndRecordRateLimit('superadmin_login', true);
        http_response_code(401);
        echo json_encode([
            "status" => "error",
            "message" => "Email atau kata sandi Superadmin tidak sesuai."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    checkAndRecordRateLimit('superadmin_login', false, true);

    // Upgrade otomatis PBKDF2 seed ke Bcrypt cost 12 di storage privat saat login sukses
    if (strpos($cfg['passwordHash'], 'pbkdf2$') === 0) {
        $authFile = resolveStorageFile('superadmin_auth.json');
        mutateJsonFileLocked($authFile, function (array $st) use ($password, $cfg) {
            $st['email'] = TL_SUPERADMIN_EMAIL;
            $st['passwordHash'] = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
            $st['pwdVer'] = (int)$cfg['pwdVer'];
            $st['updatedAt'] = gmdate('c');
            return [$st, true];
        });
    }

    $ttl = 12 * 3600; // 12 jam untuk Superadmin
    $token = issueSignedAuthToken([
        'role' => 'superadmin',
        'email' => TL_SUPERADMIN_EMAIL,
        'pwdVer' => (int)$cfg['pwdVer']
    ], $ttl);
    setAuthCookie($token, $ttl);

    echo json_encode([
        "status" => "ok",
        "role" => "superadmin",
        "email" => TL_SUPERADMIN_EMAIL,
        "token" => $token,
        "expiresIn" => $ttl
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($reqAction === 'auth_superadmin_change_password' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAuthRole($currentSession, true);

    $currentPassword = (string)($parsedBody['currentPassword'] ?? '');
    $newPassword = (string)($parsedBody['newPassword'] ?? '');

    if (strlen(trim($newPassword)) < 8) {
        http_response_code(400);
        echo json_encode([
            "status" => "error",
            "message" => "Kata sandi baru Superadmin minimal harus 8 karakter."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $cfg = getSuperadminAuthConfig();
    if ($cfg['passwordHash'] !== '' && !verifyStoredPasswordHash($currentPassword, $cfg['passwordHash'])) {
        http_response_code(401);
        echo json_encode([
            "status" => "error",
            "message" => "Kata sandi Superadmin saat ini tidak sesuai."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $newVer = ((int)$cfg['pwdVer']) + 1;
    $authFile = resolveStorageFile('superadmin_auth.json');
    mutateJsonFileLocked($authFile, function (array $st) use ($newPassword, $newVer) {
        $st['email'] = TL_SUPERADMIN_EMAIL;
        $st['passwordHash'] = password_hash($newPassword, PASSWORD_BCRYPT, ['cost' => 12]);
        $st['pwdVer'] = $newVer;
        $st['updatedAt'] = gmdate('c');
        return [$st, true];
    });

    $ttl = 12 * 3600;
    $newToken = issueSignedAuthToken([
        'role' => 'superadmin',
        'email' => TL_SUPERADMIN_EMAIL,
        'pwdVer' => $newVer
    ], $ttl);
    setAuthCookie($newToken, $ttl);

    echo json_encode([
        "status" => "ok",
        "message" => "Kata sandi Superadmin berhasil diperbarui dan seluruh sesi lama telah dicabut.",
        "token" => $newToken
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($reqAction === 'auth_student_login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!checkAndRecordRateLimit('student_login')) {
        http_response_code(429);
        echo json_encode([
            "status" => "error",
            "message" => "Terlalu banyak percobaan login gagal. Silakan tunggu 15 menit."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $identifier = strtolower(trim((string)($parsedBody['identifier'] ?? '')));
    $password = trim((string)($parsedBody['password'] ?? ''));

    if ($identifier === '' || $password === '') {
        http_response_code(400);
        echo json_encode([
            "status" => "error",
            "message" => "Masukkan Email / Nomor Registrasi beserta Kata Sandi Akun Pelajar."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $allAccounts = loadAndUpgradeStudentAccounts();
    $matchedAcc = null;
    foreach ($allAccounts as $k => $acc) {
        if ($k === '__deleted_keys' || !is_array($acc)) continue;
        $accEmail = strtolower(trim((string)($acc['email'] ?? '')));
        $accReg = strtolower(trim((string)($acc['registrationNumber'] ?? '')));
        $inEnrolled = false;
        if (!empty($acc['enrolledRegistrationNumbers']) && is_array($acc['enrolledRegistrationNumbers'])) {
            foreach ($acc['enrolledRegistrationNumbers'] as $rn) {
                if (strtolower(trim((string)$rn)) === $identifier) {
                    $inEnrolled = true;
                    break;
                }
            }
        }
        if ($accEmail === $identifier || $accReg === $identifier || $inEnrolled) {
            $matchedAcc = $acc;
            break;
        }
    }

    if ($matchedAcc === null || empty($matchedAcc['passwordHash']) || !verifyStoredPasswordHash($password, (string)$matchedAcc['passwordHash'])) {
        checkAndRecordRateLimit('student_login', true);
        http_response_code(401);
        echo json_encode([
            "status" => "error",
            "message" => "Email/Nomor Registrasi atau Kata Sandi Akun Pelajar tidak sesuai."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    checkAndRecordRateLimit('student_login', false, true);

    $ttl = 7 * 24 * 3600; // 7 hari agar sesi kelas malam & deep-link WhatsApp nyaman
    $token = issueSignedAuthToken([
        'role' => 'student',
        'email' => strtolower(trim((string)$matchedAcc['email'])),
        'regNo' => strtoupper(trim((string)$matchedAcc['registrationNumber']))
    ], $ttl);
    setAuthCookie($token, $ttl);

    echo json_encode([
        "status" => "ok",
        "role" => "student",
        "token" => $token,
        "account" => sanitizeAccountForOutput($matchedAcc)
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($reqAction === 'auth_student_register' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!checkAndRecordRateLimit('student_register')) {
        http_response_code(429);
        echo json_encode([
            "status" => "error",
            "message" => "Terlalu banyak permintaan pembuatan akun. Silakan coba lagi nanti."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $fullName = trim((string)($parsedBody['fullName'] ?? ''));
    $gender = (($parsedBody['gender'] ?? '') === 'Perempuan') ? 'Perempuan' : 'Laki-laki';
    $email = strtolower(trim((string)($parsedBody['email'] ?? '')));
    $whatsapp = trim((string)($parsedBody['whatsapp'] ?? ''));
    $city = trim((string)($parsedBody['city'] ?? ''));
    $occupation = trim((string)($parsedBody['occupation'] ?? 'Pelajar Terdaftar'));
    $password = trim((string)($parsedBody['password'] ?? ''));

    if (mb_strlen($fullName) < 3 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen(preg_replace('/\D/', '', $whatsapp)) < 9 || mb_strlen($city) < 2 || strlen($password) < 6) {
        http_response_code(400);
        echo json_encode([
            "status" => "error",
            "message" => "Data pendaftaran akun belum lengkap atau format tidak valid (kata sandi minimal 6 karakter)."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    loadAndUpgradeStudentAccounts();
    $accFile = resolveStorageFile('student_accounts.json');
    $regResult = mutateJsonFileLocked($accFile, function (array $existing) use ($fullName, $gender, $email, $whatsapp, $city, $occupation, $password) {
        foreach ($existing as $k => $acc) {
            if ($k === '__deleted_keys' || !is_array($acc)) continue;
            if (strtolower(trim((string)($acc['email'] ?? ''))) === $email) {
                return [null, ['ok' => false, 'reason' => "Email \"$email\" sudah memiliki akun. Silakan masuk dengan kata sandi Anda."]];
            }
        }

        do {
            $regNo = 'TL-2026-' . random_int(1000, 9999);
        } while (isset($existing[$regNo]));

        $createdAt = trim((string)($_POST['createdAt'] ?? '')) ?: gmdate('Y-m-d H:i:s') . ' UTC';
        $newAcc = [
            'registrationNumber' => $regNo,
            'fullName' => mb_substr($fullName, 0, 120),
            'gender' => $gender,
            'email' => mb_substr($email, 0, 160),
            'whatsapp' => mb_substr($whatsapp, 0, 40),
            'city' => mb_substr($city, 0, 100),
            'occupation' => mb_substr($occupation, 0, 100),
            'passwordHash' => password_hash($password, PASSWORD_BCRYPT),
            'enrolledProgramIds' => [],
            'enrolledRegistrationNumbers' => [],
            'completedModuleKeys' => [],
            'createdAt' => $createdAt
        ];

        // Bersihkan dari daftar deleted_keys jika mendaftar ulang secara sah
        if (isset($existing['__deleted_keys']) && is_array($existing['__deleted_keys'])) {
            $existing['__deleted_keys'] = array_values(array_filter(
                $existing['__deleted_keys'],
                function ($v) use ($email, $regNo) {
                    return $v !== $email && $v !== strtolower($regNo);
                }
            ));
        }

        $existing[$regNo] = $newAcc;
        return [$existing, ['ok' => true, 'account' => $newAcc]];
    });

    if (empty($regResult['ok'])) {
        http_response_code(409);
        echo json_encode([
            "status" => "error",
            "message" => $regResult['reason'] ?? "Gagal mendaftarkan akun."
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $createdAcc = $regResult['account'];
    $ttl = 7 * 24 * 3600;
    $token = issueSignedAuthToken([
        'role' => 'student',
        'email' => $createdAcc['email'],
        'regNo' => $createdAcc['registrationNumber']
    ], $ttl);
    setAuthCookie($token, $ttl);

    echo json_encode([
        "status" => "ok",
        "token" => $token,
        "account" => sanitizeAccountForOutput($createdAcc)
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// ============================================================================
// ENTITY ROUTING & ROLE-BASED ACCESS CONTROL (RBAC)
// ============================================================================
$entity = $_GET['entity'] ?? 'materi';
if ($entity === 'program_states' || $entity === 'programs') {
    $storageFilename = 'program_states.json';
    $canonicalEntity = 'program_states';
} elseif ($entity === 'pekan_unlock' || $entity === 'unlock') {
    $storageFilename = 'pekan_unlock.json';
    $canonicalEntity = 'pekan_unlock';
} elseif ($entity === 'quiz_scores' || $entity === 'quiz') {
    $storageFilename = 'quiz_scores.json';
    $canonicalEntity = 'quiz_scores';
} elseif ($entity === 'registrations' || $entity === 'pendaftar') {
    $storageFilename = 'registrations.json';
    $canonicalEntity = 'registrations';
} elseif ($entity === 'attendance' || $entity === 'absensi') {
    $storageFilename = 'attendance.json';
    $canonicalEntity = 'attendance';
} elseif ($entity === 'attendance_unlock' || $entity === 'attendance_sessions' || $entity === 'absen_unlock') {
    $storageFilename = 'attendance_unlock.json';
    $canonicalEntity = 'attendance_unlock';
} elseif ($entity === 'student_accounts' || $entity === 'accounts' || $entity === 'users') {
    $storageFilename = 'student_accounts.json';
    $canonicalEntity = 'student_accounts';
} elseif ($entity === 'finance_expenses' || $entity === 'expenses' || $entity === 'pengeluaran') {
    $storageFilename = 'finance_expenses.json';
    $canonicalEntity = 'finance_expenses';
} elseif ($entity === 'mutolaah_progress' || $entity === 'mutolaah') {
    $storageFilename = 'mutolaah_progress.json';
    $canonicalEntity = 'mutolaah_progress';
} elseif ($entity === 'tadribat_progress' || $entity === 'tadribat') {
    $storageFilename = 'tadribat_progress.json';
    $canonicalEntity = 'tadribat_progress';
} elseif ($entity === 'academic_calendar' || $entity === 'kalender_pendidikan' || $entity === 'kalender') {
    $storageFilename = 'academic_calendar.json';
    $canonicalEntity = 'academic_calendar';
} else {
    $storageFilename = 'custom_materi.json';
    $canonicalEntity = 'custom_materi';
}

$storageFile = resolveStorageFile($storageFilename);

function extractDriveFileIdPhp($input) {
    $trimmed = trim((string)$input);
    if ($trimmed === '') return '';
    if (preg_match('/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{10,})/i', $trimmed, $m)) {
        return $m[1];
    }
    if (preg_match('/[?&]id=([a-zA-Z0-9_-]{10,})/i', $trimmed, $m)) {
        return $m[1];
    }
    if (!preg_match('/^https?:\/\//i', $trimmed) && preg_match('/^[a-zA-Z0-9_-]{20,}$/', $trimmed)) {
        return $trimmed;
    }
    return '';
}

function fetchHttpRaw($url, $cookieFile = null, $timeout = 20) {
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        $opts = [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_MAXREDIRS => 10,
            CURLOPT_TIMEOUT => $timeout,
            CURLOPT_USERAGENT => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
        ];
        if ($cookieFile) {
            $opts[CURLOPT_COOKIEJAR] = $cookieFile;
            $opts[CURLOPT_COOKIEFILE] = $cookieFile;
        }
        curl_setopt_array($ch, $opts);
        $body = curl_exec($ch);
        $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $ctype = (string)curl_getinfo($ch, CURLINFO_CONTENT_TYPE);
        $effectiveUrl = (string)curl_getinfo($ch, CURLINFO_EFFECTIVE_URL);
        $err = curl_error($ch);
        curl_close($ch);
        return [$code, $body, $ctype, $err, $effectiveUrl];
    }
    $ctx = stream_context_create([
        'http' => [
            'method' => 'GET',
            'timeout' => $timeout,
            'ignore_errors' => true,
            'header' => "User-Agent: Mozilla/5.0\r\n"
        ]
    ]);
    $body = @file_get_contents($url, false, $ctx);
    $code = 200;
    if (isset($http_response_header[0]) && preg_match('/HTTP\/\S+\s+(\d+)/', $http_response_header[0], $m)) {
        $code = (int)$m[1];
    }
    return [$code, $body, '', $body === false ? 'Gagal mengambil URL' : '', $url];
}

function isDriveLoginOrDeniedPage($httpCode, $effectiveUrl, $pageTitle) {
    if ($httpCode === 401 || $httpCode === 403) {
        return true;
    }
    if (stripos((string)$effectiveUrl, 'accounts.google.com') !== false) {
        return true;
    }
    $cleanTitle = trim((string)$pageTitle);
    if ($cleanTitle !== '' && preg_match('/^(sign\s*in|google\s+drive:\s*sign-in|meet\s+google\s+drive|google\s+accounts|you\s+need\s+access|request\s+access|minta\s+akses|perlu\s+akses)/i', $cleanTitle)) {
        return true;
    }
    return false;
}

// ============================================================================
// GET HANDLER (WITH RBAC & PII FILTERING)
// ============================================================================
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (($_GET['action'] ?? '') === 'drive_video_meta') {
        requireAuthRole($currentSession, true);
        $rawUrl = trim((string)($_GET['url'] ?? ''));
        $fileId = extractDriveFileIdPhp($rawUrl);
        if ($fileId === '') {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Link atau File ID Google Drive tidak valid"]);
            exit;
        }
        $viewUrl = 'https://drive.google.com/file/d/' . $fileId . '/view?usp=sharing';
        [$httpCode, $html, , $errMsg, $effectiveUrl] = fetchHttpRaw($viewUrl, null, 15);
        if ($html === false || ($httpCode >= 400 && $httpCode !== 401 && $httpCode !== 403)) {
            http_response_code($httpCode >= 400 ? $httpCode : 502);
            echo json_encode(["status" => "error", "message" => "Gagal mengambil info Google Drive: " . $errMsg]);
            exit;
        }
        $title = '';
        if (preg_match('/<meta[^>]+property=["\']og:title["\'][^>]+content=["\']([^"\']+)["\']/i', $html, $tm)) {
            $title = $tm[1];
        } elseif (preg_match('/<title[^>]*>(.*?)<\/title>/is', $html, $tm)) {
            $title = $tm[1];
        }
        $title = trim(html_entity_decode($title, ENT_QUOTES | ENT_HTML5, 'UTF-8'));
        $title = preg_replace('/\s*-\s*Google\s+Drive$/iu', '', $title);
        $title = preg_replace('/\.(mp4|mkv|webm|mov|avi|m4v)$/iu', '', trim((string)$title));

        $isLoginWall = isDriveLoginOrDeniedPage($httpCode, $effectiveUrl, $title);
        if ($isLoginWall) {
            $title = '';
        }

        echo json_encode([
            "status" => "ok",
            "fileId" => $fileId,
            "title" => trim((string)$title),
            "isPublicAccessible" => !$isLoginWall
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    if (($_GET['action'] ?? '') === 'youtube_oembed') {
        requireAuthRole($currentSession, true);
        $ytUrl = trim((string)($_GET['url'] ?? ''));
        if ($ytUrl === '') {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Parameter url YouTube wajib diisi"]);
            exit;
        }
        $oembedEndpoint = 'https://www.youtube.com/oembed?url=' . urlencode($ytUrl) . '&format=json';
        [$httpCode, $respBody, , $errMsg] = fetchHttpRaw($oembedEndpoint, null, 15);
        if ($respBody === false || $httpCode >= 400) {
            http_response_code($httpCode >= 400 ? $httpCode : 502);
            echo json_encode(["status" => "error", "message" => "Gagal mengambil metadata video YouTube" . ($errMsg ? ": $errMsg" : "")]);
            exit;
        }
        $meta = json_decode($respBody, true);
        echo json_encode([
            "status" => "ok",
            "title" => trim((string)($meta['title'] ?? '')),
            "channel" => trim((string)($meta['author_name'] ?? ''))
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // 1. Finance expenses: STRICTLY Superadmin only
    if ($canonicalEntity === 'finance_expenses') {
        requireAuthRole($currentSession, true);
        $data = readJsonFileSafe($storageFile);
        echo json_encode((object)$data, JSON_UNESCAPED_UNICODE);
        exit;
    }

    // 2. Student accounts: Never expose passwords; students only receive their own account
    if ($canonicalEntity === 'student_accounts') {
        requireAuthRole($currentSession, false);
        $all = loadAndUpgradeStudentAccounts();
        $out = [];
        foreach ($all as $k => $acc) {
            if ($k === '__deleted_keys' || !is_array($acc)) continue;
            if ($currentSession['role'] === 'superadmin' || isRecordOwnedByStudent($acc, (string)$k, $currentSession)) {
                $out[$k] = sanitizeAccountForOutput($acc);
            }
        }
        echo json_encode((object)$out, JSON_UNESCAPED_UNICODE);
        exit;
    }

    // 3. Registrations, Quiz Scores, Attendance, Mutolaah, Tadribat:
    //    Superadmin gets all; Student gets ONLY their own records; Anonymous gets empty {}
    if (in_array($canonicalEntity, ['registrations', 'quiz_scores', 'attendance', 'mutolaah_progress', 'tadribat_progress'], true)) {
        if ($currentSession === null) {
            echo '{}';
            exit;
        }
        $all = readJsonFileSafe($storageFile);
        if ($currentSession['role'] === 'superadmin') {
            echo json_encode((object)$all, JSON_UNESCAPED_UNICODE);
            exit;
        }
        $filtered = [];
        foreach ($all as $k => $item) {
            if (is_array($item) && isRecordOwnedByStudent($item, (string)$k, $currentSession)) {
                $filtered[$k] = $item;
            } elseif (!is_array($item) && isRecordOwnedByStudent([], (string)$k, $currentSession)) {
                $filtered[$k] = $item;
            }
        }
        echo json_encode((object)$filtered, JSON_UNESCAPED_UNICODE);
        exit;
    }

    // 4. Public read-only entities (program_states, academic_calendar, custom_materi, pekan_unlock, attendance_unlock)
    $publicData = readJsonFileSafe($storageFile);
    echo json_encode((object)$publicData, JSON_UNESCAPED_UNICODE);
    exit;
}

// ============================================================================
// POST & DELETE HANDLER (WITH RBAC, OWNERSHIP CHECKS & ATOMIC FLOCK)
// ============================================================================
if ($_SERVER['REQUEST_METHOD'] === 'POST' || $_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $data = $parsedBody;
    $action = $reqAction;
    $deleteKey = trim((string)($_GET['key'] ?? $_GET['delete_key'] ?? (is_array($data) ? ($data['key'] ?? $data['registrationNumber'] ?? '') : '')));
    $deleteEmail = trim((string)($_GET['email'] ?? (is_array($data) ? ($data['email'] ?? '') : '')));

    // DELETE action on ANY entity is STRICTLY Superadmin only!
    if ($action === 'delete' || $_SERVER['REQUEST_METHOD'] === 'DELETE') {
        requireAuthRole($currentSession, true);

        if ($deleteKey === '' && $deleteEmail === '') {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Parameter key atau email wajib diisi untuk penghapusan."]);
            exit;
        }

        if ($canonicalEntity === 'student_accounts') {
            loadAndUpgradeStudentAccounts();
        }

        $deleted = mutateJsonFileLocked($storageFile, function (array $existing) use ($deleteKey, $deleteEmail, $canonicalEntity) {
            $targets = [];
            if ($deleteKey !== '') {
                $targets[] = $deleteKey;
                $targets[] = strtoupper($deleteKey);
                $targets[] = strtolower($deleteKey);
            }
            if ($deleteEmail !== '') {
                $targets[] = $deleteEmail;
                $targets[] = strtoupper($deleteEmail);
                $targets[] = strtolower($deleteEmail);
            }
            $targets = array_unique(array_filter($targets));

            $wasDeleted = false;
            foreach ($targets as $tg) {
                if (isset($existing[$tg]) && $tg !== '__deleted_keys') {
                    unset($existing[$tg]);
                    $wasDeleted = true;
                }
            }

            foreach ($existing as $k => $item) {
                if ($k === '__deleted_keys') continue;
                $shouldDelete = false;
                $kStr = (string)$k;
                if (in_array($kStr, $targets, true) || in_array(strtoupper($kStr), $targets, true) || in_array(strtolower($kStr), $targets, true)) {
                    $shouldDelete = true;
                }
                if (is_array($item)) {
                    $rn = strtoupper(trim((string)($item['registrationNumber'] ?? '')));
                    $em = strtolower(trim((string)($item['email'] ?? '')));
                    foreach ($targets as $tg) {
                        if (($rn !== '' && $rn === strtoupper($tg)) || ($em !== '' && $em === strtolower($tg))) {
                            $shouldDelete = true;
                            break;
                        }
                    }
                }
                if ($shouldDelete) {
                    unset($existing[$k]);
                    $wasDeleted = true;
                }
            }

            if ($canonicalEntity === 'student_accounts') {
                $deletedMeta = isset($existing['__deleted_keys']) && is_array($existing['__deleted_keys'])
                    ? $existing['__deleted_keys']
                    : [];
                foreach ($targets as $tg) {
                    $deletedMeta[] = strtolower($tg);
                }
                $existing['__deleted_keys'] = array_values(array_unique($deletedMeta));
                $wasDeleted = true;
            }

            return [$wasDeleted ? $existing : null, $wasDeleted];
        });

        echo json_encode(["status" => "ok", "message" => "Item berhasil dihapus dari $canonicalEntity", "deleted" => $deleted]);
        exit;
    }

    if (!is_array($data)) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Format JSON tidak valid"]);
        exit;
    }

    // Superadmin-only write entities
    $superadminOnlyWriteEntities = [
        'program_states',
        'pekan_unlock',
        'attendance_unlock',
        'finance_expenses',
        'academic_calendar',
        'custom_materi'
    ];
    if (in_array($canonicalEntity, $superadminOnlyWriteEntities, true)) {
        requireAuthRole($currentSession, true);
    } else {
        // Student or Superadmin must be authenticated for registrations, student_accounts, quiz_scores, attendance, mutolaah, tadribat
        requireAuthRole($currentSession, false);
    }

    $isSuper = ($currentSession['role'] ?? '') === 'superadmin';

    // Entity-specific RBAC & Atomic Locked Mutation
    if ($canonicalEntity === 'student_accounts') {
        loadAndUpgradeStudentAccounts();
    }

    $mutationOutcome = mutateJsonFileLocked($storageFile, function (array $existing) use ($canonicalEntity, $data, $isSuper, $currentSession) {
        // 1. Superadmin config maps (deep merge)
        if (in_array($canonicalEntity, ['program_states', 'pekan_unlock', 'attendance_unlock'], true)) {
            foreach ($data as $key => $values) {
                if (is_array($values) && isset($existing[$key]) && is_array($existing[$key])) {
                    $existing[$key] = array_merge($existing[$key], $values);
                } else {
                    $existing[$key] = $values;
                }
            }
            return [$existing, ['status' => 'ok', 'count' => count($existing)]];
        }

        // 2. Attendance: Student can only submit attendance for their own registrationNumber
        if ($canonicalEntity === 'attendance') {
            foreach ($data as $key => $values) {
                if (!$isSuper) {
                    $checkArr = is_array($values) ? $values : [];
                    if (!isRecordOwnedByStudent($checkArr, (string)$key, $currentSession)) {
                        return [null, ['httpCode' => 403, 'status' => 'error', 'message' => 'Tidak diizinkan mencatat absensi untuk akun lain.']];
                    }
                }
                if (is_array($values) && isset($existing[$key]) && is_array($existing[$key])) {
                    $existing[$key] = array_merge($existing[$key], $values);
                } else {
                    $existing[$key] = $values;
                }
            }
            return [$existing, ['status' => 'ok', 'count' => count($existing)]];
        }

        // 3. Quiz Scores: Single-attempt immutable lock + Student ownership check
        if ($canonicalEntity === 'quiz_scores') {
            $hasAlreadySubmitted = false;
            $rejectedKeys = [];

            foreach ($data as $key => $sub) {
                if (!is_array($sub)) continue;
                if (!$isSuper && !isRecordOwnedByStudent($sub, (string)$key, $currentSession)) {
                    return [null, ['httpCode' => 403, 'status' => 'error', 'message' => 'Tidak diizinkan mengirim nilai ujian atas nama santri lain.']];
                }

                $user = strtolower(trim((string)($sub['user'] ?? '')));
                $pekan = trim((string)($sub['pekanKey'] ?? ''));
                $scoreVal = isset($sub['score']) ? max(0, min(100, (int)round((float)$sub['score']))) : 0;
                $sub['score'] = $scoreVal;

                $alreadyExists = false;
                foreach ($existing as $exKey => $exVal) {
                    if (!is_array($exVal)) continue;
                    $exUser = strtolower(trim((string)($exVal['user'] ?? '')));
                    $exPekan = trim((string)($exVal['pekanKey'] ?? ''));
                    if (($exPekan === $pekan && $exUser === $user && $user !== '' && $pekan !== '') || $exKey === $key) {
                        $alreadyExists = true;
                        break;
                    }
                }

                if ($alreadyExists && !$isSuper) {
                    $hasAlreadySubmitted = true;
                    $rejectedKeys[] = $key;
                } else {
                    $existing[$key] = $sub;
                }
            }

            if ($hasAlreadySubmitted && count($rejectedKeys) === count($data)) {
                return [null, [
                    'status' => 'locked',
                    'message' => 'Latihan pekan ini sudah pernah dikerjakan sebelumnya dan telah dikunci permanen. Pengerjaan ulang ditolak oleh server.',
                    'count' => count($existing)
                ]];
            }
            return [$existing, ['status' => 'ok', 'count' => count($existing)]];
        }

        // 4. Registrations: Student can only create new registration for their own email; cannot overwrite payment/status of existing
        if ($canonicalEntity === 'registrations') {
            $items = isset($data['registrationNumber']) ? [$data['registrationNumber'] => $data] : $data;
            foreach ($items as $k => $item) {
                if (!is_array($item)) continue;
                $regKey = trim((string)($item['registrationNumber'] ?? $k));
                if ($regKey === '') continue;

                if (!$isSuper) {
                    $itemEmail = strtolower(trim((string)($item['email'] ?? '')));
                    if ($itemEmail === '' || $itemEmail !== strtolower($currentSession['email'] ?? '')) {
                        return [null, ['httpCode' => 403, 'status' => 'error', 'message' => 'Email pendaftaran harus sesuai dengan akun pelajar yang sedang login.']];
                    }
                    if (isset($existing[$regKey])) {
                        return [null, ['httpCode' => 403, 'status' => 'error', 'message' => 'Perubahan data pendaftaran & status pembayaran hanya dapat dilakukan oleh Superadmin.']];
                    }
                    // Pastikan pendaftar baru tidak memalsukan status lunas dari klien
                    unset($item['paidTuitionIDR'], $item['installmentPaidCount'], $item['monthlyExtraPayments']);
                }
                $existing[$regKey] = $item;
            }
            return [$existing, ['status' => 'ok', 'count' => count($existing)]];
        }

        // 5. Student Accounts: Preserve passwordHash; Students can only update safe progress fields on their own account
        if ($canonicalEntity === 'student_accounts') {
            $items = (isset($data['registrationNumber']) || isset($data['email'])) ? [$data] : $data;
            foreach ($items as $k => $item) {
                if ($k === '__deleted_keys' || !is_array($item)) continue;
                $targetKey = !empty($item['registrationNumber'])
                    ? strtoupper(trim((string)$item['registrationNumber']))
                    : strtolower(trim((string)($item['email'] ?? $k)));
                if ($targetKey === '') continue;

                if (!$isSuper && !isRecordOwnedByStudent($item, $targetKey, $currentSession)) {
                    return [null, ['httpCode' => 403, 'status' => 'error', 'message' => 'Tidak diizinkan mengubah profil akun pelajar lain.']];
                }

                $prev = $existing[$targetKey] ?? [];
                $preservedHash = $prev['passwordHash'] ?? null;

                if ($isSuper && !empty($item['password']) && is_string($item['password'])) {
                    $preservedHash = password_hash($item['password'], PASSWORD_BCRYPT);
                }
                unset($item['password']);

                if (!$isSuper && !empty($prev)) {
                    // Pelajar hanya boleh memperbarui progres belajar & pendaftaran miliknya sendiri
                    $allowedStudentFields = [
                        'enrolledProgramIds',
                        'enrolledRegistrationNumbers',
                        'completedModuleKeys',
                        'city',
                        'occupation',
                        'whatsapp'
                    ];
                    $mergedAcc = $prev;
                    foreach ($allowedStudentFields as $f) {
                        if (array_key_exists($f, $item)) {
                            $mergedAcc[$f] = $item[$f];
                        }
                    }
                } else {
                    $mergedAcc = array_merge($prev, $item);
                }

                if ($preservedHash) {
                    $mergedAcc['passwordHash'] = $preservedHash;
                }
                $existing[$targetKey] = $mergedAcc;
            }
            return [$existing, ['status' => 'ok', 'count' => count($existing)]];
        }

        // 6. Finance Expenses (Superadmin already verified above)
        if ($canonicalEntity === 'finance_expenses') {
            if (isset($data['id'])) {
                $existing[$data['id']] = $data;
            } else {
                foreach ($data as $k => $item) {
                    if (is_array($item) && isset($item['id'])) {
                        $existing[$item['id']] = $item;
                    } else {
                        $existing[$k] = $item;
                    }
                }
            }
            return [$existing, ['status' => 'ok', 'count' => count($existing)]];
        }

        // 7. Mutolaah & Tadribat Progress: Student can only write their own `student:<email|reg>` key
        if ($canonicalEntity === 'mutolaah_progress' || $canonicalEntity === 'tadribat_progress') {
            foreach ($data as $ownerKey => $val) {
                if (!$isSuper && !isRecordOwnedByStudent([], (string)$ownerKey, $currentSession)) {
                    return [null, ['httpCode' => 403, 'status' => 'error', 'message' => 'Tidak diizinkan mengubah progres bacaan santri lain.']];
                }
                $existing[$ownerKey] = $val;
            }
            return [$existing, ['status' => 'ok', 'count' => count($existing)]];
        }

        // 8. Academic Calendar & Custom Materi (Superadmin already verified above)
        if ($canonicalEntity === 'academic_calendar' && isset($data['events'])) {
            return [$data, ['status' => 'ok', 'count' => count($data['events'] ?? [])]];
        }
        $merged = array_merge($existing, $data);
        return [$merged, ['status' => 'ok', 'count' => count($merged)]];
    });

    if (!empty($mutationOutcome['httpCode'])) {
        http_response_code((int)$mutationOutcome['httpCode']);
        unset($mutationOutcome['httpCode']);
        echo json_encode($mutationOutcome, JSON_UNESCAPED_UNICODE);
        exit;
    }

    if (($mutationOutcome['status'] ?? '') === 'locked') {
        echo json_encode($mutationOutcome, JSON_UNESCAPED_UNICODE);
        exit;
    }

    echo json_encode([
        "status" => "ok",
        "message" => "Data $canonicalEntity berhasil disimpan dengan aman di server",
        "count" => $mutationOutcome['count'] ?? 0
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

http_response_code(405);
echo json_encode(["status" => "error", "message" => "Method not allowed"]);
