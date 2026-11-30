export function computeTempAdminSignature(expMs: number, adminPassword: string): string {
  const payload = `${expMs}:${adminPassword}:btc_pool_temp_v1`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + ((i + 1) * 31);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(36).padStart(7, '0');
  const part2 = (h2 >>> 0).toString(36).padStart(7, '0');
  return `${part1}${part2}`;
}

export function verifyTempAdminToken(
  token: string | null | undefined,
  expMs: number,
  adminPassword: string,
  revokedBeforeMs = 0
): boolean {
  if (!token || !Number.isFinite(expMs) || expMs <= 0) return false;
  if (Date.now() >= expMs) return false;
  if (revokedBeforeMs > 0 && expMs <= revokedBeforeMs) return false;
  return token.trim() === computeTempAdminSignature(expMs, adminPassword);
}

export function buildTempAdminUrl(
  origin: string,
  expMs: number,
  adminPassword: string
): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const sig = computeTempAdminSignature(expMs, adminPassword);
  return `${cleanOrigin}/admin?temp_key=${encodeURIComponent(sig)}&exp=${expMs}`;
}
