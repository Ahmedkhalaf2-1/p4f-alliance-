/**
 * Minimal signed admin session. Works in both Proxy and Node server code
 * (Web Crypto only). Cookie value: `<expiresAtMs>.<hex hmac>`.
 */
export const SESSION_COOKIE = "p4f_admin";
export const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

const encoder = new TextEncoder();

async function hmac(data: string): Promise<string> {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) throw new Error("AUTH_SECRET is missing or too short (min 16 chars).");
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function createSessionToken(now: number): Promise<string> {
  const exp = String(now + SESSION_TTL_MS);
  return `${exp}.${await hmac(`admin:${exp}`)}`;
}

export async function verifySessionToken(token: string | undefined, now: number): Promise<boolean> {
  if (!token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < now) return false;
  try {
    return safeEqual(sig, await hmac(`admin:${exp}`));
  } catch {
    return false;
  }
}

/** Constant-time password check (compares HMACs so lengths never leak). */
export async function checkPassword(input: string): Promise<boolean> {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  try {
    return safeEqual(await hmac(`pw:${input}`), await hmac(`pw:${expected}`));
  } catch {
    return false;
  }
}
