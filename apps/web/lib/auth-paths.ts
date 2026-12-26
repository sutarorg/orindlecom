export const authRoutes = { login: "/login", signup: "/signup", forgot: "/forgot-password", reset: "/reset-password", verify: "/verify-email" } as const;
export type AuthMode = keyof typeof authRoutes;
export const defaultAuthRedirect = "/dashboard";

const sensitiveQueryKeys = new Set(["email", "password", "confirmpassword", "token", "token_hash", "code", "access_token", "refresh_token", "id_token", "otp", "verification", "error", "error_code", "error_description"]);
const reservedPath = /^\/(?:auth|api|_next)(?:\/|$)/i;

export function isAuthPath(pathname: string): boolean {
  const normalized = pathname.split(/[?#]/, 1)[0].replace(/\/+$/, "").toLowerCase() || "/";
  return (Object.values(authRoutes) as string[]).some((path) => normalized === path) || normalized === "/auth" || normalized.startsWith("/auth/");
}

/** Only same-origin, relative application pages can be return targets; never accept auth/callback or secrets. */
export function safeReturnTarget(value: unknown): string | null {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value !== value.trim() || /\s/.test(value) || value.length > 2048) return null;
  const boundary = value.indexOf("?");
  const rawRoute = boundary < 0 ? value : value.slice(0,boundary);
  if (/%2f|%5c|%25|%00|%0a|%0d|%09/i.test(rawRoute)) return null;
  const parsed = new URL(value,"https://orindle.invalid");
  const submitted = parsed.pathname === "/dashboard/products/new" ? parsed.searchParams.get("url") : null;
  let safeSubmission = false;
  if (submitted) { try { const url = new URL(submitted); safeSubmission = ["http:","https:"].includes(url.protocol) && !!url.hostname && !url.username && !url.password; } catch { return null; } }
  const protectedQuery = boundary < 0 ? "" : value.slice(boundary).split("&").filter(part=>!safeSubmission || !part.replace(/^\?/,"").startsWith("url=")).join("&");
  if (/%2f|%5c|%25|%00|%0a|%0d|%09/i.test(protectedQuery)) return null;
  let decoded = value;
  for (let i = 0; i < 4; i++) {
    if (decoded.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(decoded) || /%5c|%25|%00|%0a|%0d|%09/i.test(decoded)) return null;
    let next: string;
    try { next = decodeURIComponent(decoded); } catch { return null; }
    if (next === decoded) break;
    decoded = next;
  }
  if (decoded.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(decoded) || decoded.includes("%")) return null;
  const rawPath = decoded.split(/[?#]/, 1)[0];
  if (rawPath.split("/").some((part) => part === "." || part === "..") || isAuthPath(rawPath) || reservedPath.test(rawPath)) return null;
  try {
    const url = new URL(value, "https://orindle.invalid");
    if (url.origin !== "https://orindle.invalid" || url.username || url.password || isAuthPath(url.pathname) || reservedPath.test(url.pathname)) return null;
    if ([...url.searchParams.keys()].some((key) => sensitiveQueryKeys.has(key.toLowerCase()))) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch { return null; }
}

export function safeAuthRedirect(value: unknown, fallback = defaultAuthRedirect): string { return safeReturnTarget(value) ?? safeReturnTarget(fallback) ?? defaultAuthRedirect; }

export function authHref(path: string, next?: string | null): string {
  const target = safeReturnTarget(next);
  return target ? `${path}?next=${encodeURIComponent(target)}` : path;
}
