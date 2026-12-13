<?php
if (!defined('TL_API_INTERNAL')) {
    http_response_code(403);
    exit('Forbidden');
}

/**
 * File ini diperbarui secara otomatis melalui perintah terminal lokal:
 *   npm run set-admin-password
 *
 * Hanya menyimpan hash kriptografi satu arah (PBKDF2-HMAC-SHA256 / Bcrypt),
 * TIDAK PERNAH menyimpan kata sandi asli (plaintext).
 */
return [
    'email' => 'mazharhajid@gmail.com',
    'passwordHash' => '',
    'updatedAt' => ''
];
