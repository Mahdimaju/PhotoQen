import crypto from "node:crypto";

// shortcut: fallback dev secret for local demo; set APP_SIGNING_SECRET in production env.
const SECRET =
  process.env.APP_SIGNING_SECRET || "photoqen-local-dev-signing-secret-v1";

function signPayload(payload: string): string {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export interface SignedMediaClaims {
  code: string;
  photoId: string;
  quality: "web" | "original";
  exp: number;
}

export function createSignedMediaToken(
  claims: Omit<SignedMediaClaims, "exp">,
  ttlSeconds = 900
): string {
  const body: SignedMediaClaims = {
    ...claims,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(body)).toString("base64url");
  return `${encoded}.${signPayload(encoded)}`;
}

export function verifySignedMediaToken(token: string): SignedMediaClaims | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!safeEqual(sig, signPayload(encoded))) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SignedMediaClaims;
    if (
      typeof parsed.exp !== "number" ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    if (parsed.quality !== "web" && parsed.quality !== "original") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function createAdminSessionToken(ttlSeconds = 60 * 60 * 12): string {
  const payload = JSON.stringify({
    role: "admin",
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  });
  const encoded = Buffer.from(payload).toString("base64url");
  return `${encoded}.${signPayload(encoded)}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  if (!safeEqual(sig, signPayload(encoded))) return false;
  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as { role?: string; exp?: number };
    return (
      parsed.role === "admin" &&
      typeof parsed.exp === "number" &&
      parsed.exp >= Math.floor(Date.now() / 1000)
    );
  } catch {
    return false;
  }
}

export function verifyAdminPassword(candidate: string): boolean {
  // shortcut: default PIN for local preview; override with ADMIN_PASSWORD env in deployment.
  const expected = process.env.ADMIN_PASSWORD || "photoqen-admin";
  return safeEqual(candidate.trim(), expected);
}
