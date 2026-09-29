export const LIMITS = Object.freeze({
  title: 100, caption: 1000, comment: 1000, name: 30, search: 120,
  fileBytes: 250 * 1024 * 1024, sessionBytes: 500 * 1024 * 1024,
  videos: 5, commentsPerVideo: 100, videoSeconds: 1800, shortSeconds: 60,
});

/** Bound text at the application boundary, including non-form callers. */
export function boundedText(value, maximum) {
  return typeof value === "string" ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, maximum) : "";
}

export function parseRoute(hash) {
  const home = { view: "home", id: undefined };
  if (typeof hash !== "string" || hash.length > 512) return home;
  const [view, encoded, extra] = hash.replace(/^#/, "").split("/");
  if (extra !== undefined || !["home", "explore", "shorts", "following", "library", "studio", "watch", "creator"].includes(view)) return home;
  try {
    const id = encoded ? decodeURIComponent(encoded) : undefined;
    if (id && (id.length > 120 || /[\u0000-\u001F\u007F/]/.test(id))) return home;
    return { view, id };
  } catch { return home; }
}

/** Container checks are a preview safeguard, not a malware scanner. */
export async function validateVideoFile(file, sessionBytes = 0, count = 0) {
  if (count >= LIMITS.videos) throw new Error("This session can hold 5 local videos. Refresh to start a new session.");
  if (!file.size || file.size > LIMITS.fileBytes) throw new Error("Choose a video smaller than 250 MB.");
  if (sessionBytes + file.size > LIMITS.sessionBytes) throw new Error("Local videos can use up to 500 MB per session. Try a smaller file.");
  const extension = file.name.split(".").pop()?.toLowerCase();
  const mp4 = extension === "mp4" && file.type === "video/mp4";
  const webm = extension === "webm" && file.type === "video/webm";
  if (!mp4 && !webm) throw new Error("Choose an MP4 or WebM video with a matching file type.");
  const header = new Uint8Array(await file.slice(0, 32).arrayBuffer());
  const valid = mp4
    ? header.length >= 12 && String.fromCharCode(...header.slice(4, 8)) === "ftyp"
    : header.length >= 4 && [0x1a, 0x45, 0xdf, 0xa3].every((byte, i) => header[i] === byte);
  if (!valid) throw new Error("This file does not appear to be a valid MP4 or WebM video.");
}

export function validateDuration(duration, short = false) {
  if (!Number.isFinite(duration) || duration <= 0) throw new Error("Wait for a readable video preview before continuing.");
  if (duration > (short ? LIMITS.shortSeconds : LIMITS.videoSeconds)) {
    throw new Error(short ? "Shorts can be up to 60 seconds. Switch to long-form for longer videos." : "Local previews can be up to 30 minutes long.");
  }
}

export const BASE_SECURITY_HEADERS = Object.freeze({
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "X-DNS-Prefetch-Control": "off",
});

export function createSecurityPolicy(production = true) {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  const nonce = btoa(String.fromCharCode(...bytes));
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}'${production ? "" : " 'unsafe-eval'"}`,
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "media-src 'self' blob:",
    `connect-src 'self'${production ? "" : " ws: wss:"}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-src 'none'",
    "frame-ancestors 'self' https://chatgpt.com",
    ...(production ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
  return { nonce, csp };
}
