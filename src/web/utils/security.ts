/**
 * Production Client-Side Security Utilities
 * - Validates uploaded media files (MIME allowlist + size cap)
 * - Enforces HTTPS-only external link safety
 * - Stores optional BYOK API keys in sessionStorage only (never persisted across browser restarts)
 */

const ALLOWED_AUDIO_MIME_PREFIXES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/aac',
  'audio/flac',
];

const MAX_AUDIO_BYTES = 25 * 1024 * 1024; // 25 MB safety limit

export function validateAudioUpload(file: Pick<File, 'name' | 'size' | 'type'>): { ok: boolean; error?: string } {
  if (!file) return { ok: false, error: 'No file selected.' };
  if (file.size <= 0) return { ok: false, error: 'Uploaded file is empty.' };
  if (file.size > MAX_AUDIO_BYTES) {
    return { ok: false, error: 'Audio file exceeds 25 MB safety limit.' };
  }
  const mime = (file.type || '').toLowerCase();
  const extOk = /\.(mp3|wav|m4a|ogg|webm|aac|flac)$/i.test(file.name || '');
  const mimeOk = mime ? ALLOWED_AUDIO_MIME_PREFIXES.some((allowed) => mime.startsWith(allowed)) : extOk;
  if (!mimeOk && !extOk) {
    return { ok: false, error: 'Unsupported file type. Please upload an MP3, WAV, M4A, OGG, or WebM audio file.' };
  }
  return { ok: true };
}

export function isSafeExternalUrl(raw?: string): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeDisplayFilename(name: string, maxLen = 24): string {
  const clean = String(name || '')
    .replace(/[^\w.\- ]+/g, '')
    .trim();
  return clean.length > maxLen ? `${clean.slice(0, maxLen)}…` : clean || 'audio';
}

export function readSessionKey(key: string): string {
  try {
    return window.sessionStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

export function writeSessionKey(key: string, value: string): void {
  try {
    if (!value) {
      window.sessionStorage.removeItem(key);
    } else {
      window.sessionStorage.setItem(key, value);
    }
    // Ensure any legacy persistent localStorage copy is scrubbed
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage quota or private-browsing exceptions
  }
}
