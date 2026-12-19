import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { GoogleAuth } from 'google-auth-library';

export function getFirebaseConfig() {
  const { ADMIN_EMAIL, FIREBASE_PROJECT_ID, GOOGLE_SERVICE_ACCOUNT_JSON } = process.env;
  if (!ADMIN_EMAIL?.trim() || !FIREBASE_PROJECT_ID?.trim() ||
      !GOOGLE_SERVICE_ACCOUNT_JSON) throw new Error('Configuration');
  const credentials = JSON.parse(GOOGLE_SERVICE_ACCOUNT_JSON);
  if (!credentials.client_email || !credentials.private_key || !credentials.project_id) throw new Error('Configuration');
  return {
    adminEmail: ADMIN_EMAIL.trim().toLowerCase(),
    projectId: FIREBASE_PROJECT_ID.trim(),
    credentials,
  };
}

export function getConfig() {
  const config = getFirebaseConfig();
  const { SPREADSHEET_ID } = process.env;
  if (!SPREADSHEET_ID?.trim()) throw new Error('Configuration');
  return { ...config, spreadsheetId: SPREADSHEET_ID.trim() };
}

export function createTokenVerifier(sdk) {
  return async (token, config) => {
    const app = sdk.getApps().find(item => item.name === 'menu-admin') ||
      sdk.initializeApp({ credential: sdk.cert(config.credentials), projectId: config.projectId }, 'menu-admin');
    return sdk.getAuth(app).verifyIdToken(token, true);
  };
}

export const verifyToken = createTokenVerifier({ getApps, initializeApp, cert, getAuth });

export function createAuthUserDeleter(sdk) {
  return async (uid, config) => {
    const app = sdk.getApps().find(item => item.name === 'menu-admin') ||
      sdk.initializeApp({ credential: sdk.cert(config.credentials), projectId: config.projectId }, 'menu-admin');
    const firebaseAuth = sdk.getAuth(app);
    let user;
    try {
      user = await firebaseAuth.getUser(uid);
    } catch (error) {
      if (error?.code === 'auth/user-not-found') return;
      throw error;
    }
    if (user.email?.trim().toLowerCase() === config.adminEmail) {
      const error = new Error('Protected account');
      error.code = 'protected-account';
      throw error;
    }
    try {
      await firebaseAuth.deleteUser(uid);
    } catch (error) {
      if (error?.code !== 'auth/user-not-found') throw error;
    }
  };
}

export const deleteAuthUser = createAuthUserDeleter({ getApps, initializeApp, cert, getAuth });

async function request(config, path, options = {}) {
  const auth = new GoogleAuth({
    credentials: config.credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  const client = await auth.getClient();
  const response = await client.request({
    url: `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(config.spreadsheetId)}${path}`,
    ...options,
  });
  return response.data;
}

const normalize = value => value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const quote = title => `'${title.replace(/'/g, "''")}'`;

export function createSheetsClient(request) {
  async function readSheets(config) {
    const metadata = await request(config, '?fields=sheets(properties(title))');
    const sheets = metadata.sheets || [];
    const titles = ['produtos', 'horarios'].map(name => {
      const matches = sheets.filter(sheet => normalize(sheet.properties?.title || '') === name);
      if (matches.length !== 1) throw new Error('Sheet');
      return matches[0].properties.title;
    });
    const query = new URLSearchParams();
    titles.forEach(title => query.append('ranges', quote(title)));
    query.set('includeGridData', 'true');
    query.set('fields', 'sheets(properties(title),data(rowData(values(formattedValue,effectiveValue,userEnteredValue))))');
    const data = await request(config, `?${query}`);
    return titles.map(title => {
      const sheet = data.sheets?.find(item => item.properties?.title === title);
      if (!sheet) throw new Error('Sheet');
      return { title, rows: sheet.data?.[0]?.rowData || [] };
    });
  }

  async function writeCells(config, title, row, cells) {
    const data = cells.map(([column, value]) => {
      let n = column + 1;
      let letters = '';
      while (n > 0) {
        n--;
        letters = String.fromCharCode(65 + n % 26) + letters;
        n = Math.floor(n / 26);
      }
      return { range: `${quote(title)}!${letters}${row}`, values: [[value]] };
    });
    await request(config, '/values:batchUpdate', {
      method: 'POST',
      data: { valueInputOption: 'RAW', data },
    });
  }
  return { readSheets, writeCells };
}

export const { readSheets, writeCells } = createSheetsClient(request);
