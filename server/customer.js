import { sameOrigin, tokenRejections } from './admin-security.js';

class HttpError extends Error {
  constructor(status) { super('Request failed'); this.status = status; }
}

export function createHandler(deps) {
  const logError = deps.logError || (category => console.error('customer_admin_error', category));
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    try {
      if (!sameOrigin(req)) throw new HttpError(403);
      if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        throw new HttpError(405);
      }
      let config;
      try { config = deps.getConfig(); } catch { throw new HttpError(503); }
      const match = /^Bearer ([^\s]{1,8192})$/.exec(req.headers.authorization || '');
      if (!match) throw new HttpError(401);
      let user;
      try { user = await deps.verifyToken(match[1], config); } catch (error) {
        if (!tokenRejections.has(error?.code)) logError('firebase_verification_backend');
        throw new HttpError(401);
      }
      if (user?.email_verified !== true || typeof user.email !== 'string' ||
          user.email.trim().toLowerCase() !== config.adminEmail || typeof user.uid !== 'string') throw new HttpError(403);
      if (!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers['content-type'] || '')) throw new HttpError(415);
      if (Number(req.headers['content-length'] || 0) > 1024) throw new HttpError(413);
      let body = req.body;
      if (typeof body === 'string') {
        if (Buffer.byteLength(body) > 1024) throw new HttpError(413);
        try { body = JSON.parse(body); } catch { throw new HttpError(400); }
      }
      if (!body || typeof body !== 'object' || Array.isArray(body) ||
          Object.keys(body).length !== 1 || typeof body.uid !== 'string' ||
          body.uid.length < 1 || body.uid.length > 128 ||
          body.uid !== body.uid.trim() || /[\/\u0000-\u001f\u007f]/.test(body.uid)) throw new HttpError(400);
      if (body.uid === user.uid) throw new HttpError(403);
      try {
        await deps.deleteAuthUser(body.uid, config);
      } catch (error) {
        if (error?.code === 'protected-account') throw new HttpError(403);
        throw error;
      }
      return res.status(200).json({ ok: true });
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 500;
      if (status === 503) logError('configuration');
      else if (status === 500) logError('backend_failure');
      return res.status(status).json({ error: 'Request failed' });
    }
  };
}
