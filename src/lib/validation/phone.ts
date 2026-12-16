const PHONE_CHAR_REGEX = /^[+]?[\d\s\-()]+$/;

export function sanitizePhoneInput(value: string): string {
  const cleaned = value.replace(/[^\d+\s\-()]/g, '');
  const hasLeadingPlus = cleaned.startsWith('+');
  const withoutPlus = cleaned.replace(/\+/g, '');
  return hasLeadingPlus ? `+${withoutPlus}` : withoutPlus;
}

export function extractPhoneDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function isValidPhoneNumber(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || !PHONE_CHAR_REGEX.test(trimmed)) return false;
  const digits = extractPhoneDigits(trimmed);
  return digits.length >= 10 && digits.length <= 15;
}
