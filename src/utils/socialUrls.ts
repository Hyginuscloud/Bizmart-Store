/**
 * Safely validates and normalizes external social media URLs.
 * Only permits http:// and https:// schemes to prevent javascript:/data: injection.
 */
export function sanitizeSocialUrl(raw?: string | null): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';

  // Reject dangerous or non-web schemes explicitly
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return '';
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return '';
    }
    return parsed.toString();
  } catch {
    return '';
  }
}
