export function sameOrigin(req) {
  if (!req.headers.origin) return true;
  try {
    const origin = new URL(req.headers.origin);
    return origin.origin === req.headers.origin &&
      origin.host.toLowerCase() === String(req.headers.host || '').toLowerCase() &&
      (origin.protocol === 'https:' ||
       (origin.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname)));
  } catch { return false; }
}

export const tokenRejections = new Set([
  'auth/argument-error', 'auth/invalid-argument', 'auth/invalid-id-token',
  'auth/id-token-expired', 'auth/id-token-revoked', 'auth/user-disabled', 'auth/user-not-found',
]);
