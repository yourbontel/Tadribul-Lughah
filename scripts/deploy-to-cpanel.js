/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Script Otomatisasi Deploy (GitHub Actions / Lokal) -> cPanel (FTP / FTPS)
 */

import * as ftp from 'basic-ftp';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import dotenv from 'dotenv';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const args = new Set(process.argv.slice(2));
const skipBuild = args.has('--skip-build') || process.env.SKIP_BUILD === 'true';
const prepareOnly = args.has('--prepare-only') || process.env.PREPARE_ONLY === 'true';
const dryRun = args.has('--dry-run') || process.env.DRY_RUN === 'true';
const isCI = process.env.GITHUB_ACTIONS === 'true' || process.env.CI === 'true';

// 1. Muat Environment Variables lokal (.env.cpanel atau .env) saat tidak berjalan di CI
if (!isCI) {
  const cpanelEnvPath = path.join(rootDir, '.env.cpanel');
  const defaultEnvPath = path.join(rootDir, '.env');
  if (fs.existsSync(cpanelEnvPath)) {
    dotenv.config({ path: cpanelEnvPath });
  } else if (fs.existsSync(defaultEnvPath)) {
    dotenv.config({ path: defaultEnvPath });
  }
}

const host = (process.env.CPANEL_FTP_HOST || '').trim();
const user = (process.env.CPANEL_FTP_USER || '').trim();
const password = process.env.CPANEL_FTP_PASSWORD || '';

const parsedPort = parseInt((process.env.CPANEL_FTP_PORT || '').trim() || '21', 10);
const port = Number.isNaN(parsedPort) ? 21 : parsedPort;

const rawRemoteDir = (process.env.CPANEL_REMOTE_DIR || '').trim();
const remoteDir =
  rawRemoteDir === '/' || rawRemoteDir === '.'
    ? ''
    : rawRemoteDir.replace(/^\/+|\/+$/g, '') || 'public_html';

const secureRaw = (process.env.CPANEL_FTP_SECURE || '').trim().toLowerCase();
const secure = secureRaw === 'implicit' ? 'implicit' : secureRaw === 'true';
const rejectUnauthorized =
  (process.env.CPANEL_FTP_REJECT_UNAUTHORIZED || '').trim().toLowerCase() !== 'false';

const MAX_UPLOAD_ATTEMPTS = 2;

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function isAuthError(err) {
  const code = err?.code;
  const msg = String(err?.message || '').toLowerCase();
  return code === 530 || msg.includes('530') || msg.includes('login authentication failed') || msg.includes('login incorrect');
}

async function uploadToCpanel(distDir) {
  const client = new ftp.Client(60000);
  client.ftp.verbose = process.env.CPANEL_FTP_VERBOSE === 'true';

  try {
    const accessOptions = {
      host,
      port,
      user,
      password,
      secure
    };
    if (secure && !rejectUnauthorized) {
      accessOptions.secureOptions = { rejectUnauthorized: false };
    }

    await client.access(accessOptions);
    console.log('✅ Berhasil terhubung dan terautentikasi ke cPanel!');

    // 6. Masuk / Pastikan Remote Dir dengan deteksi cerdas
    let targetDir = remoteDir;
    try {
      const currentDir = await client.pwd();
      console.log(`📂 Direktori awal FTP: ${currentDir}`);
      const list = await client.list();
      const hasPublicHtml = list.some(item => item.name === 'public_html' && item.isDirectory);
      if (!hasPublicHtml && remoteDir === 'public_html') {
        // Akun FTP kemungkinan dibuat khusus dan sudah langsung mengarah ke folder web domain
        console.log('ℹ️  Folder public_html tidak ada di subfolder; file akan diunggah langsung ke direktori aktif domain.');
        targetDir = '';
      }
    } catch (dirErr) {
      console.log(`ℹ️  Pemberitahuan direktori: ${dirErr.message}`);
    }

    // Unggah seluruh isi dist/ ke targetDir (uploadFromDir otomatis memastikan targetDir ada)
    console.log(`\n[3/3] 📤 Mengunggah seluruh file ke: ${targetDir ? '/' + targetDir : 'root domain'}...`);
    if (targetDir) {
      await client.uploadFromDir(distDir, targetDir);
    } else {
      await client.uploadFromDir(distDir);
    }
    return targetDir;
  } finally {
    client.close();
  }
}

async function deploy() {
  const modeLabel = isCI ? 'GITHUB ACTIONS -> CPANEL' : 'LOKAL -> CPANEL';
  console.log('\n================================================================');
  console.log(`🚀 ${modeLabel} AUTO DEPLOYMENT PIPELINE`);
  console.log('================================================================');

  // 2. Validasi Kredensial FTP (kecuali mode --dry-run atau --prepare-only)
  const missingVars = [];
  if (!host) missingVars.push('CPANEL_FTP_HOST');
  if (!user) missingVars.push('CPANEL_FTP_USER');
  if (!password) missingVars.push('CPANEL_FTP_PASSWORD');

  if (!dryRun && !prepareOnly && missingVars.length > 0) {
    console.error(`\n⚠️  KREDENSIAL CPANEL BELUM LENGKAP! Variabel kosong: ${missingVars.join(', ')}`);
    if (isCI) {
      console.log('\nSilakan tambahkan GitHub Repository Secrets di:');
      console.log('  Settings -> Secrets and variables -> Actions -> New repository secret');
      console.log('  Wajib   : CPANEL_FTP_HOST, CPANEL_FTP_USER, CPANEL_FTP_PASSWORD');
      console.log('  Opsional: CPANEL_FTP_PORT (default 21), CPANEL_REMOTE_DIR (default public_html), CPANEL_FTP_SECURE (default false)');
    } else {
      console.log('\nSilakan buka file: .env.cpanel di folder utama dan isi:');
      console.log('  CPANEL_FTP_HOST     = (contoh: ftp.domainanda.com atau IP server)');
      console.log('  CPANEL_FTP_USER     = (username cPanel / FTP Anda)');
      console.log('  CPANEL_FTP_PASSWORD = (password cPanel / FTP Anda)');
      console.log('  CPANEL_REMOTE_DIR   = public_html (default)\n');
      console.log('Setelah diisi, jalankan kembali: npm run deploy');
    }
    console.log('================================================================\n');
    process.exit(1);
  }

  // 3. Menjalankan Build Vite Terbaru (kecuali --skip-build)
  if (skipBuild) {
    console.log('\n[1/3] ⏭️  Melewati build Vite (--skip-build aktif, menggunakan folder dist/ yang sudah ada).');
  } else {
    console.log('\n[1/3] 🔨 Mengompilasi kode terbaru dengan Vite (npm run build)...');
    try {
      execSync('npm run build', { cwd: rootDir, stdio: 'inherit' });
    } catch (err) {
      console.error('❌ Gagal mengompilasi kode (build error):', err.message);
      process.exit(1);
    }
  }

  const distDir = path.join(rootDir, 'dist');
  if (!fs.existsSync(distDir)) {
    console.error('❌ Folder dist/ tidak ditemukan. Pastikan `npm run build` sudah dijalankan.');
    process.exit(1);
  }

  // 4. Pastikan .htaccess tersalin ke folder dist/
  const htaccessSrc = path.join(rootDir, 'public', '.htaccess');
  const htaccessDest = path.join(distDir, '.htaccess');
  if (fs.existsSync(htaccessSrc) && !fs.existsSync(htaccessDest)) {
    fs.copyFileSync(htaccessSrc, htaccessDest);
    console.log('📄 File .htaccess cPanel otomatis disalin ke dist/');
  }

  // 4b. JANGAN timpa database data live di cPanel
  const runtimeFilesToPreserve = [
    'program_states.json',
    'custom_materi.json',
    'quiz_scores.json',
    'registrations.json',
    'pekan_unlock.json',
    'attendance.json',
    'student_accounts.json',
    'attendance_unlock.json',
    'gemini_config.json',
    'finance_expenses.json',
    'mutolaah_progress.json',
    'tadribat_progress.json',
    'academic_calendar.json',
    'superadmin_auth.json',
    'auth_ratelimit.json',
    'server_secret.key'
  ];
  for (const file of runtimeFilesToPreserve) {
    const filePath = path.join(distDir, file);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
        console.log(`🛡️  File runtime data '${file}' dikeluarkan dari dist/ agar database live di cPanel tidak tertimpa.`);
      } catch (e) {
        console.warn(`Peringatan file ${file}:`, e.message);
      }
    }
  }

  if (prepareOnly || dryRun) {
    const readyEntries = fs.readdirSync(distDir).sort();
    if (prepareOnly) {
      console.log('\n✅ Folder dist/ siap diunggah (mode --prepare-only).');
      console.log(`✓ Isi dist/ siap   : ${readyEntries.join(', ')}`);
    } else {
      console.log('\n🧪 MODE DRY-RUN AKTIF: Tidak ada koneksi FTP yang dilakukan.');
      console.log(`✓ Target Folder    : ${remoteDir ? '/' + remoteDir : 'root domain'}`);
      console.log(`✓ Port / Secure    : ${port} / ${String(secure)}`);
      console.log(`✓ Isi dist/ siap   : ${readyEntries.join(', ')}`);
    }
    console.log('================================================================\n');
    return;
  }

  // 5. Hubungkan ke Server cPanel via FTP (dengan retry jika gangguan jaringan sementara)
  console.log(`\n[2/3] 📡 Menghubungkan ke cPanel FTP: ${host}:${port} (secure=${String(secure)})...`);
  let uploadedDir = remoteDir;
  for (let attempt = 1; attempt <= MAX_UPLOAD_ATTEMPTS; attempt++) {
    try {
      uploadedDir = await uploadToCpanel(distDir);
      break;
    } catch (err) {
      const canRetry = attempt < MAX_UPLOAD_ATTEMPTS && !isAuthError(err);
      if (canRetry) {
        console.warn(`\n⚠️  Percobaan ${attempt} gagal (${err.message}). Mencoba ulang dalam 5 detik...`);
        await sleep(5000);
        continue;
      }

      console.error('\n❌ GAGAL MENGUNGGAH KE CPANEL:', err.message);
      console.log('\nTips Penyelesaian:');
      if (isCI) {
        console.log('1. Pastikan GitHub Secrets CPANEL_FTP_HOST, CPANEL_FTP_USER, dan CPANEL_FTP_PASSWORD sudah benar.');
        console.log('2. Jika menggunakan FTP biasa, pastikan CPANEL_FTP_SECURE=false (atau kosongkan).');
        console.log('3. Jika FTPS gagal karena sertifikat SSL shared hosting, set CPANEL_FTP_REJECT_UNAUTHORIZED=false.');
        console.log('4. Pastikan firewall cPanel / CSF tidak memblokir IP runner GitHub Actions pada port FTP.');
      } else {
        console.log('1. Pastikan Host, Username, dan Password FTP di .env.cpanel sudah benar.');
        console.log('2. Jika menggunakan FTP biasa, pastikan CPANEL_FTP_SECURE=false.');
        console.log('3. Pastikan port 21 tidak diblokir oleh firewall penyedia hosting Anda.');
      }
      console.log('');
      process.exit(1);
    }
  }

  const nowStr =
    new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(new Date()) + ' WIB';

  console.log('\n================================================================');
  console.log('🎉 DEPLOY KE CPANEL BERHASIL 100%!');
  console.log('================================================================');
  console.log(`✓ Host Target      : ${host}`);
  console.log(`✓ Folder Server    : ${uploadedDir ? '/' + uploadedDir : 'root domain'}`);
  console.log(`✓ Waktu Deploy     : ${nowStr}`);
  console.log('✓ Halaman Terkirim : index.html, login.html, pelajar.html,');
  console.log('                     superadmin.html, edit-jadwal.html, materi.html,');
  console.log('                     latihan.html, ujian.html, mutolaah.html,');
  console.log('                     api.php, assets bundle, dan .htaccess');
  console.log('\n🌐 Website Anda sekarang sudah LANGSUNG LIVE dan terupdate di cPanel!');
  console.log('================================================================\n');
}

deploy();
