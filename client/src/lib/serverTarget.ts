// Server target resolution — external hosting support (PLAN.md §2 #1).
// The static client never talks to anything except the socket connection target; this module only builds/validates that URL and persists it in localStorage so returning users don't re-enter it every session.

export const SERVER_TARGET_STORAGE_KEY = 'keg-brawl:server-target'; // full URL string, e.g. "http://192.168.1.10:3000"

export interface ServerTargetInput {
  protocol: 'http' | 'https';
  host: string; // IP address or hostname — no scheme/path (validated)
  port: number; // integer 1–65535
}

// Read the stored target URL from localStorage. Returns null when absent or storage is unavailable (private mode, etc.).
export function loadStoredServerUrl(): string | null {
  try {
    const value = window.localStorage.getItem(SERVER_TARGET_STORAGE_KEY);
    return typeof value === 'string' && value.trim() ? value : null;
  } catch {
    return null; // storage unavailable — treat as no stored target (the prompt will be shown)
  }
}

export function saveServerUrl(url: string): void {
  try {
    window.localStorage.setItem(SERVER_TARGET_STORAGE_KEY, url);
  } catch {
    // storage unavailable — ignore (the prompt will simply reappear next session)
  }
}

export function clearStoredServerUrl(): void {
  try {
    window.localStorage.removeItem(SERVER_TARGET_STORAGE_KEY);
  } catch {
    // storage unavailable — ignore
  }
}

// Build a socket URL from host/port/protocol with validation (PLAN.md §2 #1 — IP address / hostname and port).
export function buildServerUrl(input: ServerTargetInput): string {
  const protocol = input.protocol === 'https' ? 'https' : 'http'; // default http
  const host = typeof input.host === 'string' ? input.host.trim() : '';
  if (!host) {
    throw new Error('Enter a server IP address or hostname');
  }
  if (/[\s/?#:]/.test(host) || /^https?:$/i.test(host)) {
    throw new Error('Enter just the IP address or hostname — no protocol, path or port (use the port field for the port)');
  }
  const port = Number(input.port);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Port must be an integer between 1 and 65535');
  }
  return `${protocol}://${host}:${port}`;
}
