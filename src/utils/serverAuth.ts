/**
 * Utilitas Otentikasi Sisi Server (cPanel api.php) & Sanitasi URL Eksternal
 */

export const SERVER_AUTH_TOKEN_KEY = 'tl_server_auth_token_v1';
export const SUPERADMIN_SESSION_KEY = 'tl_superadmin_verified_session_v1';
export const SUPERADMIN_EMAIL = 'mazharhajid@gmail.com';
const DEV_LOCAL_SUPERADMIN_HASH_KEY = 'tl_dev_superadmin_pwd_v1';

export function getStoredAuthToken(): string {
  if (typeof window === 'undefined') return '';
  try {
    return (
      window.localStorage.getItem(SERVER_AUTH_TOKEN_KEY) ||
      window.sessionStorage.getItem(SERVER_AUTH_TOKEN_KEY) ||
      ''
    );
  } catch {
    return '';
  }
}

export function setStoredAuthToken(token: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (token) {
      window.localStorage.setItem(SERVER_AUTH_TOKEN_KEY, token);
      window.sessionStorage.setItem(SERVER_AUTH_TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(SERVER_AUTH_TOKEN_KEY);
      window.sessionStorage.removeItem(SERVER_AUTH_TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function getAuthHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { ...(extra || {}) };
  const token = getStoredAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Validasi skema URL eksternal (mencegah XSS melalui `javascript:` atau `data:` URI pada meetingLink, dll.)
 */
export function sanitizeExternalHttpUrl(rawUrl: string | undefined | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Jika user mengetik domain tanpa protokol (mis. meet.google.com/abc-defg-hij)
    if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(trimmed)) {
      return `https://${trimmed}`;
    }
  }
  return null;
}

/**
 * Validasi target redirect internal agar aman dari Open Redirect namun tetap
 * mempertahankan query parameter deep-link (?program=...&pekan=...) dari WhatsApp.
 */
const ALLOWED_INTERNAL_PAGES = [
  'pelajar',
  'materi',
  'ujian',
  'latihan',
  'mutolaah',
  'tadribat',
  'superadmin',
  'edit-jadwal',
  'index'
];

export function resolveSafeInternalRedirect(
  rawRedirect: string | null | undefined,
  fallbackPage: string,
  allowedPages?: string[]
): string {
  if (!rawRedirect) return fallbackPage;
  const trimmed = rawRedirect.trim();
  if (
    !trimmed ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('//') ||
    trimmed.includes('..') ||
    /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
  ) {
    return fallbackPage;
  }

  const normalized = trimmed.replace(/^\.?\//, '');
  const splitIdx = normalized.search(/[?#]/);
  const rawPage = (splitIdx === -1 ? normalized : normalized.slice(0, splitIdx)).replace(/\/+$/, '');
  const suffix = splitIdx === -1 ? '' : normalized.slice(splitIdx);
  const cleanPage = rawPage.replace(/\.html$/i, '').toLowerCase();
  const whitelist = (allowedPages || ALLOWED_INTERNAL_PAGES).map((p) =>
    p.replace(/^\.?\//, '').replace(/\.html$/i, '').toLowerCase()
  );
  if (!whitelist.includes(cleanPage)) {
    return fallbackPage;
  }

  return cleanPage === 'index' ? `/${suffix}` : `/${cleanPage}${suffix}`;
}

async function parsePhpJsonOrDetectDevNoPhp(res: Response): Promise<{
  isPhpUnavailableInDev: boolean;
  data: Record<string, unknown> | null;
}> {
  const text = await res.text();
  const trimmed = text.trim();
  if (trimmed.startsWith('<?php')) {
    return { isPhpUnavailableInDev: Boolean(import.meta.env.DEV), data: null };
  }
  try {
    const parsed = JSON.parse(trimmed);
    return {
      isPhpUnavailableInDev: false,
      data: parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null
    };
  } catch {
    return {
      isPhpUnavailableInDev: Boolean(import.meta.env.DEV) && res.status === 404,
      data: null
    };
  }
}

export async function checkSuperadminConfiguredOnServer(): Promise<{
  configured: boolean;
  authenticatedAsSuperadmin: boolean;
}> {
  try {
    const res = await fetch(`./api.php?action=auth_verify&_t=${Date.now()}`, {
      cache: 'no-store',
      credentials: 'same-origin',
      headers: getAuthHeaders()
    });
    const { isPhpUnavailableInDev, data } = await parsePhpJsonOrDetectDevNoPhp(res);
    if (isPhpUnavailableInDev && import.meta.env.DEV) {
      const hasDevPass = Boolean(localStorage.getItem(DEV_LOCAL_SUPERADMIN_HASH_KEY));
      const saved =
        localStorage.getItem(SUPERADMIN_SESSION_KEY) ||
        sessionStorage.getItem(SUPERADMIN_SESSION_KEY);
      return {
        configured: hasDevPass,
        authenticatedAsSuperadmin: Boolean(
          hasDevPass && saved && saved.toLowerCase() === SUPERADMIN_EMAIL.toLowerCase()
        )
      };
    }

    const sessionObj = data?.session as { role?: string; email?: string } | null | undefined;
    const isSuper =
      Boolean(data?.authenticated) &&
      sessionObj?.role === 'superadmin' &&
      (sessionObj?.email || '').toLowerCase() === SUPERADMIN_EMAIL.toLowerCase();

    return {
      configured: data?.superadminConfigured !== false,
      authenticatedAsSuperadmin: isSuper
    };
  } catch {
    if (import.meta.env.DEV) {
      const hasDevPass = Boolean(localStorage.getItem(DEV_LOCAL_SUPERADMIN_HASH_KEY));
      return { configured: hasDevPass, authenticatedAsSuperadmin: false };
    }
    return { configured: true, authenticatedAsSuperadmin: false };
  }
}

export async function setupInitialSuperadminPasswordOnServer(
  emailInput: string,
  newPasswordInput: string
): Promise<{ ok: true; token: string } | { ok: false; reason: string; alreadyConfigured?: boolean }> {
  const email = emailInput.trim().toLowerCase();
  const password = newPasswordInput.trim();

  if (email !== SUPERADMIN_EMAIL.toLowerCase()) {
    return {
      ok: false,
      reason: `Akses ditolak! Hanya email resmi Superadmin yang dapat mengaktifkan kata sandi.`
    };
  }

  if (password.length < 8) {
    return {
      ok: false,
      reason: 'Kata sandi Superadmin minimal harus terdiri dari 8 karakter.'
    };
  }

  try {
    const res = await fetch('./api.php?action=auth_superadmin_setup', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const { isPhpUnavailableInDev, data } = await parsePhpJsonOrDetectDevNoPhp(res);
    if (isPhpUnavailableInDev && import.meta.env.DEV) {
      if (localStorage.getItem(DEV_LOCAL_SUPERADMIN_HASH_KEY)) {
        return {
          ok: false,
          alreadyConfigured: true,
          reason: 'Kata sandi Superadmin sudah disetel. Silakan masuk menggunakan kata sandi Anda.'
        };
      }
      localStorage.setItem(DEV_LOCAL_SUPERADMIN_HASH_KEY, btoa(encodeURIComponent(password)));
      const devToken = 'dev-local-superadmin-token';
      setStoredAuthToken(devToken);
      localStorage.setItem(SUPERADMIN_SESSION_KEY, SUPERADMIN_EMAIL);
      sessionStorage.setItem(SUPERADMIN_SESSION_KEY, SUPERADMIN_EMAIL);
      return { ok: true, token: devToken };
    }

    if (!res.ok || !data || data.status !== 'ok') {
      return {
        ok: false,
        alreadyConfigured: data?.code === 'ALREADY_CONFIGURED',
        reason:
          (typeof data?.message === 'string' && data.message) ||
          'Gagal menyimpan kata sandi awal Superadmin.'
      };
    }

    const token = typeof data.token === 'string' ? data.token : '';
    setStoredAuthToken(token);
    localStorage.setItem(SUPERADMIN_SESSION_KEY, SUPERADMIN_EMAIL);
    sessionStorage.setItem(SUPERADMIN_SESSION_KEY, SUPERADMIN_EMAIL);
    return { ok: true, token };
  } catch {
    return {
      ok: false,
      reason: 'Tidak dapat menghubungi server (api.php). Periksa koneksi jaringan Anda.'
    };
  }
}

export async function loginSuperadminOnServer(
  emailInput: string,
  passwordInput: string
): Promise<{ ok: true; token: string } | { ok: false; reason: string }> {
  const email = emailInput.trim().toLowerCase();
  const password = passwordInput.trim();

  if (email !== SUPERADMIN_EMAIL.toLowerCase()) {
    return {
      ok: false,
      reason: `Akses ditolak! Email "${emailInput}" tidak terdaftar sebagai Superadmin.`
    };
  }

  if (!password) {
    return {
      ok: false,
      reason: 'Kata sandi Superadmin wajib diisi.'
    };
  }

  try {
    const res = await fetch('./api.php?action=auth_superadmin_login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const { isPhpUnavailableInDev, data } = await parsePhpJsonOrDetectDevNoPhp(res);

    if (isPhpUnavailableInDev && import.meta.env.DEV) {
      const savedDevEncoded = localStorage.getItem(DEV_LOCAL_SUPERADMIN_HASH_KEY);
      if (savedDevEncoded && savedDevEncoded !== btoa(encodeURIComponent(password))) {
        return {
          ok: false,
          reason: 'Email atau kata sandi Superadmin tidak sesuai.'
        };
      }
      if (password.length < 8) {
        return {
          ok: false,
          reason: '[Mode Dev Lokal] Kata sandi Superadmin minimal 8 karakter.'
        };
      }
      const devToken = 'dev-local-superadmin-token';
      setStoredAuthToken(devToken);
      localStorage.setItem(SUPERADMIN_SESSION_KEY, SUPERADMIN_EMAIL);
      sessionStorage.setItem(SUPERADMIN_SESSION_KEY, SUPERADMIN_EMAIL);
      return { ok: true, token: devToken };
    }

    if (!res.ok || !data || data.status !== 'ok') {
      return {
        ok: false,
        reason:
          (typeof data?.message === 'string' && data.message) ||
          'Email atau kata sandi Superadmin tidak sesuai.'
      };
    }

    const token = typeof data.token === 'string' ? data.token : '';
    setStoredAuthToken(token);
    localStorage.setItem(SUPERADMIN_SESSION_KEY, SUPERADMIN_EMAIL);
    sessionStorage.setItem(SUPERADMIN_SESSION_KEY, SUPERADMIN_EMAIL);
    return { ok: true, token };
  } catch {
    if (import.meta.env.DEV && password.length >= 8) {
      const devToken = 'dev-local-superadmin-token';
      setStoredAuthToken(devToken);
      localStorage.setItem(SUPERADMIN_SESSION_KEY, SUPERADMIN_EMAIL);
      sessionStorage.setItem(SUPERADMIN_SESSION_KEY, SUPERADMIN_EMAIL);
      return { ok: true, token: devToken };
    }
    return {
      ok: false,
      reason: 'Tidak dapat menghubungi server otentikasi (api.php). Periksa koneksi jaringan Anda.'
    };
  }
}

export async function verifySuperadminSessionOnServer(): Promise<boolean> {
  try {
    const res = await fetch(`./api.php?action=auth_verify&_t=${Date.now()}`, {
      cache: 'no-store',
      credentials: 'same-origin',
      headers: getAuthHeaders()
    });

    const { isPhpUnavailableInDev, data } = await parsePhpJsonOrDetectDevNoPhp(res);
    if (isPhpUnavailableInDev && import.meta.env.DEV) {
      const saved =
        localStorage.getItem(SUPERADMIN_SESSION_KEY) ||
        sessionStorage.getItem(SUPERADMIN_SESSION_KEY);
      return Boolean(saved && saved.toLowerCase() === SUPERADMIN_EMAIL.toLowerCase());
    }

    const sessionObj = data?.session as { role?: string; email?: string } | null | undefined;
    const isValid =
      Boolean(data?.authenticated) &&
      sessionObj?.role === 'superadmin' &&
      (sessionObj?.email || '').toLowerCase() === SUPERADMIN_EMAIL.toLowerCase();

    if (!isValid) {
      localStorage.removeItem(SUPERADMIN_SESSION_KEY);
      sessionStorage.removeItem(SUPERADMIN_SESSION_KEY);
    }
    return isValid;
  } catch {
    if (import.meta.env.DEV) {
      const saved =
        localStorage.getItem(SUPERADMIN_SESSION_KEY) ||
        sessionStorage.getItem(SUPERADMIN_SESSION_KEY);
      return Boolean(saved && saved.toLowerCase() === SUPERADMIN_EMAIL.toLowerCase());
    }
    return false;
  }
}

export async function changeSuperadminPasswordOnServer(
  currentPassword: string,
  newPassword: string
): Promise<{ ok: true; message: string } | { ok: false; reason: string }> {
  if (newPassword.trim().length < 8) {
    return {
      ok: false,
      reason: 'Kata sandi baru Superadmin minimal harus 8 karakter.'
    };
  }

  try {
    const res = await fetch('./api.php?action=auth_superadmin_change_password', {
      method: 'POST',
      credentials: 'same-origin',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        currentPassword: currentPassword.trim(),
        newPassword: newPassword.trim()
      })
    });

    const { isPhpUnavailableInDev, data } = await parsePhpJsonOrDetectDevNoPhp(res);
    if (isPhpUnavailableInDev && import.meta.env.DEV) {
      return {
        ok: false,
        reason:
          'Server PHP tidak aktif di Vite dev server lokal. Untuk menyetel hash sandi awal secara lokal, jalankan `npm run set-admin-password` di terminal.'
      };
    }

    if (!res.ok || !data || data.status !== 'ok') {
      return {
        ok: false,
        reason:
          (typeof data?.message === 'string' && data.message) ||
          'Gagal memperbarui kata sandi Superadmin.'
      };
    }

    if (typeof data.token === 'string' && data.token) {
      setStoredAuthToken(data.token);
    }

    return {
      ok: true,
      message:
        (typeof data.message === 'string' && data.message) ||
        'Kata sandi Superadmin berhasil diperbarui.'
    };
  } catch {
    return {
      ok: false,
      reason: 'Gagal menghubungi server cPanel (api.php).'
    };
  }
}

export async function logoutServerSession(): Promise<void> {
  setStoredAuthToken('');
  try {
    localStorage.removeItem(SUPERADMIN_SESSION_KEY);
    sessionStorage.removeItem(SUPERADMIN_SESSION_KEY);
  } catch {
    // Ignore
  }
  try {
    await fetch('./api.php?action=auth_logout', {
      method: 'POST',
      credentials: 'same-origin'
    });
  } catch {
    // Ignore network errors during logout
  }
}
