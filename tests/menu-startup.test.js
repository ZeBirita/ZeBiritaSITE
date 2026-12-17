import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('menu function starts and rejects anonymous requests without require(ESM)', () => {
  const entry = new URL('../api/admin/menu.js', import.meta.url).href;
  const script = `
    const { default: handler } = await import(${JSON.stringify(entry)});
    const response = {
      setHeader() {},
      status(code) { this.code = code; return this; },
      json(body) {
        if (this.code !== 401 || body.error !== 'Request failed') process.exitCode = 1;
      },
    };
    await handler({ method: 'GET', headers: { host: 'localhost' } }, response);
    if (response.code !== 401) process.exitCode = 1;
  `;
  const result = spawnSync(process.execPath, [
    '--no-experimental-require-module', '--input-type=module', '-e', script,
  ], {
    encoding: 'utf8',
    timeout: 15_000,
    env: {
      ...process.env,
      ADMIN_EMAIL: 'admin@example.invalid',
      FIREBASE_PROJECT_ID: 'test-project',
      SPREADSHEET_ID: 'test-sheet',
      GOOGLE_SERVICE_ACCOUNT_JSON: JSON.stringify({
        client_email: 'test@example.invalid',
        private_key: 'test-key',
        project_id: 'test-project',
      }),
    },
  });
  assert.equal(result.error, undefined);
  assert.equal(result.status, 0, result.stderr);
});

test('Firebase Admin rejects invalid tokens with revocation checking enabled', async () => {
  const { initializeApp, deleteApp } = await import('firebase-admin/app');
  const { getAuth } = await import('firebase-admin/auth');
  const app = initializeApp({ projectId: 'test-project' }, 'menu-invalid-token-test');
  try {
    await assert.rejects(getAuth(app).verifyIdToken('invalid', true), { code: 'auth/argument-error' });
  } finally {
    await deleteApp(app);
  }
});
