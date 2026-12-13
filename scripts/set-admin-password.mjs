/**
 * Interactive CLI untuk menyetel Kata Sandi Superadmin secara lokal (hidden input)
 * tanpa pernah menampilkan atau menyimpan kata sandi asli (plaintext).
 *
 * Cara pakai di terminal lokal:
 *   npm run set-admin-password
 */
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const targetPhpPath = path.resolve(__dirname, '..', 'public', 'superadmin_hash.php');

function promptHidden(questionText) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true
    });

    const stdin = process.stdin;
    let muted = false;
    const origWrite = rl._writeToOutput;
    rl._writeToOutput = function (strToWrite) {
      if (muted) {
        if (strToWrite.includes('\n') || strToWrite.includes('\r')) {
          origWrite.call(rl, strToWrite);
        } else {
          origWrite.call(rl, '*');
        }
      } else {
        origWrite.call(rl, strToWrite);
      }
    };

    rl.question(questionText, (answer) => {
      muted = false;
      rl.close();
      if (stdin.isTTY) {
        process.stdout.write('\n');
      }
      resolve(answer);
    });
    muted = true;
  });
}

async function main() {
  console.log('\n======================================================');
  console.log('🔐 KONFIGURASI HASH KATA SANDI SUPERADMIN (CPANEL)');
  console.log('======================================================');
  console.log('Input Anda disembunyikan (*) dan hanya hash PBKDF2-SHA256');
  console.log('(310.000 iterasi) yang akan disimpan ke public/superadmin_hash.php.\n');

  const pass1 = (await promptHidden('Masukkan Kata Sandi Baru Superadmin (min. 8 karakter): ')).trim();
  if (pass1.length < 8) {
    console.error('❌ Gagal: Kata sandi minimal harus 8 karakter.');
    process.exit(1);
  }

  const pass2 = (await promptHidden('Konfirmasi Ulang Kata Sandi Superadmin              : ')).trim();
  if (pass1 !== pass2) {
    console.error('❌ Gagal: Konfirmasi kata sandi tidak cocok.');
    process.exit(1);
  }

  const iterations = 310000;
  const salt = crypto.randomBytes(16);
  const derived = crypto.pbkdf2Sync(pass1, salt, iterations, 32, 'sha256');
  const formattedHash = `pbkdf2$sha256$${iterations}$${salt.toString('hex')}$${derived.toString('hex')}`;
  const nowIso = new Date().toISOString();

  const phpContent = `<?php
if (!defined('TL_API_INTERNAL')) {
    http_response_code(403);
    exit('Forbidden');
}

/**
 * Digenerate secara otomatis oleh scripts/set-admin-password.mjs
 * Hanya menyimpan hash kriptografi satu arah (tidak menyimpan kata sandi asli).
 */
return [
    'email' => 'mazharhajid@gmail.com',
    'passwordHash' => '${formattedHash}',
    'updatedAt' => '${nowIso}'
];
`;

  fs.writeFileSync(targetPhpPath, phpContent, 'utf8');
  console.log('\n✅ Hash kata sandi Superadmin berhasil disimpan ke public/superadmin_hash.php!');
  console.log('➡️  Langkah selanjutnya: commit & push (atau jalankan `npm run deploy`) ke cPanel.\n');
}

main().catch((err) => {
  console.error('❌ Terjadi kesalahan:', err.message);
  process.exit(1);
});
