const normalize = value => value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const aliases = {
  segunda: 'monday', 'segunda-feira': 'monday', monday: 'monday',
  terca: 'tuesday', 'terca-feira': 'tuesday', tuesday: 'tuesday',
  quarta: 'wednesday', 'quarta-feira': 'wednesday', wednesday: 'wednesday',
  quinta: 'thursday', 'quinta-feira': 'thursday', thursday: 'thursday',
  sexta: 'friday', 'sexta-feira': 'friday', friday: 'friday',
  sabado: 'saturday', saturday: 'saturday', domingo: 'sunday', sunday: 'sunday',
};
const dayKey = value => {
  const key = typeof value === 'string' ? normalize(value) : '';
  return Object.hasOwn(aliases, key) ? aliases[key] : undefined;
};
const timeValid = value => typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
const idValid = value => typeof value === 'string' && value.length > 0 && value.length <= 128 &&
  value === value.trim() && !/[\u0000-\u001f\u007f]/.test(value);
const priceValid = value => typeof value === 'number' && Number.isFinite(value) &&
  value >= 0 && value <= 1000000 && /^\d+(?:\.\d{1,2})?$/.test(String(value));

class HttpError extends Error {
  constructor(status) { super('Request failed'); this.status = status; }
}

function exactFields(value, fields) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === fields.length && fields.every(key => Object.hasOwn(value, key));
}

function validate(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400);
  const fields = body.type === 'product'
    ? ['type', 'id', 'available', 'price', 'expected']
    : body.type === 'hours' ? ['type', 'day', 'closed', 'opensAt', 'closesAt', 'expected'] : [];
  if (!fields.length || !exactFields(body, fields)) throw new HttpError(400);
  if (body.type === 'product') {
    if (!idValid(body.id) || typeof body.available !== 'boolean' || !priceValid(body.price) ||
        !exactFields(body.expected, ['available', 'price']) ||
        typeof body.expected.available !== 'boolean' || !priceValid(body.expected.price)) throw new HttpError(400);
  } else {
    const empty = body.opensAt === '' && body.closesAt === '';
    if (!dayKey(body.day) || body.day.length > 32 || typeof body.closed !== 'boolean' ||
        !(body.closed && empty) && (!timeValid(body.opensAt) || !timeValid(body.closesAt) || body.opensAt === body.closesAt) ||
        !exactFields(body.expected, ['closed', 'opensAt', 'closesAt']) ||
        typeof body.expected.closed !== 'boolean' ||
        typeof body.expected.opensAt !== 'string' || body.expected.opensAt.length > 128 ||
        typeof body.expected.closesAt !== 'string' || body.expected.closesAt.length > 128) {
      throw new HttpError(400);
    }
  }
}

function effective(cell) {
  const value = cell?.effectiveValue || {};
  return value.stringValue ?? value.numberValue ?? value.boolValue ?? '';
}
function display(cell) {
  return String(cell?.formattedValue ?? effective(cell)).trim();
}
function boolean(cell) {
  const value = effective(cell);
  const text = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (value === true || value === 1 || ['1', 'true', 'sim', 'verdadeiro'].includes(text)) return true;
  if (value === false || value === 0 || ['0', 'false', 'nao', 'não'].includes(text)) return false;
  throw new Error('Invalid sheet');
}
function price(cell) {
  const raw = effective(cell);
  const text = typeof raw === 'string' ? raw.trim().replace(',', '.') : raw;
  if (typeof text === 'string' && !/^\d+(?:\.\d{1,2})?$/.test(text)) throw new Error('Invalid sheet');
  const value = Number(text);
  if (!priceValid(value)) throw new Error('Invalid sheet');
  return value;
}
function table(sheet, required, kind) {
  if (!sheet || !Array.isArray(sheet.rows) || sheet.rows.length > 10001) throw new Error('Invalid sheet');
  const rows = sheet.rows;
  const header = rows[0]?.values || [];
  if (header.length > 256) throw new Error('Invalid sheet');
  const columns = required.map(name => {
    const indexes = header.flatMap((cell, index) => normalize(display(cell)) === name ? [index] : []);
    if (indexes.length !== 1) throw new Error('Invalid sheet');
    return indexes[0];
  });
  const seen = new Set();
  const records = [];
  rows.slice(1).forEach((row, index) => {
    const cells = row?.values || [];
    if (cells.length > 256) throw new Error('Invalid sheet');
    if (!cells.some(cell => display(cell) !== '')) return;
    const values = columns.map(column => cells[column]);
    const keyText = display(values[0]);
    if (!keyText) return;
    const key = kind === 'product' ? keyText : dayKey(keyText);
    if (!(kind === 'product' ? idValid(key) : key)) throw new Error('Invalid sheet');
    if (seen.has(key)) throw new HttpError(409);
    seen.add(key);
    let item;
    if (kind === 'product') {
      item = { id: keyText, available: boolean(values[1]), price: price(values[2]) };
    } else {
      const closed = boolean(values[1]);
      const opensAt = closed ? '' : display(values[2]);
      const closesAt = closed ? '' : display(values[3]);
      item = { day: keyText, closed, opensAt, closesAt };
    }
    records.push({
      key, item, row: index + 2, signature: JSON.stringify(values),
      formulas: values.slice(1).map(cell => cell?.userEnteredValue?.formulaValue !== undefined),
    });
  });
  return { title: sheet.title, columns, records };
}
function parse(sheets) {
  return {
    products: table(sheets[0], ['id', 'disponivel', 'preco'], 'product'),
    hours: table(sheets[1], ['dia', 'fechado', 'abertura', 'fechamento'], 'hours'),
  };
}

function sameOrigin(req) {
  if (!req.headers.origin) return true;
  try {
    const origin = new URL(req.headers.origin);
    return origin.origin === req.headers.origin &&
      origin.host.toLowerCase() === String(req.headers.host || '').toLowerCase() &&
      (origin.protocol === 'https:' ||
       (origin.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname)));
  } catch { return false; }
}

export function createHandler(deps) {
  const logError = deps.logError || (category => console.error('menu_admin_error', category));
  const tokenRejections = new Set([
    'auth/argument-error', 'auth/invalid-argument', 'auth/invalid-id-token',
    'auth/id-token-expired', 'auth/id-token-revoked', 'auth/user-disabled', 'auth/user-not-found',
  ]);
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    try {
      if (!sameOrigin(req)) throw new HttpError(403);
      if (!['GET', 'POST'].includes(req.method)) {
        res.setHeader('Allow', 'GET, POST');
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
          user.email.trim().toLowerCase() !== config.adminEmail) throw new HttpError(403);

      let body;
      if (req.method === 'POST') {
        if (!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers['content-type'] || '')) throw new HttpError(415);
        if (Number(req.headers['content-length'] || 0) > 4096) throw new HttpError(413);
        body = req.body;
        if (typeof body === 'string') {
          if (Buffer.byteLength(body) > 4096) throw new HttpError(413);
          try { body = JSON.parse(body); } catch { throw new HttpError(400); }
        }
        if (Buffer.byteLength(JSON.stringify(body ?? null)) > 4096) throw new HttpError(413);
        validate(body);
      }
      const first = parse(await deps.readSheets(config));
      if (req.method === 'GET') {
        return res.status(200).json({
          products: first.products.records.map(record => record.item),
          hours: first.hours.records.map(record => record.item),
        });
      }
      const type = body.type === 'product' ? 'products' : 'hours';
      const key = type === 'products' ? body.id : dayKey(body.day);
      const target = first[type].records.find(record => record.key === key);
      if (!target) throw new HttpError(404);
      if (Object.keys(body.expected).some(field => body.expected[field] !== target.item[field])) throw new HttpError(409);
      const second = parse(await deps.readSheets(config));
      const current = second[type].records.find(record => record.key === key);
      if (!current || current.row !== target.row || current.signature !== target.signature ||
          second[type].title !== first[type].title ||
          JSON.stringify(second[type].columns) !== JSON.stringify(first[type].columns)) throw new HttpError(409);
      if ((type === 'hours' && body.closed ? current.formulas.slice(0, 1) : current.formulas).some(Boolean)) {
        throw new HttpError(409);
      }
      const columns = second[type].columns;
      const cells = type === 'products'
        ? [[columns[1], body.available ? 1 : 0], [columns[2], body.price]]
        : body.closed ? [[columns[1], 1]]
          : [[columns[1], 0], [columns[2], body.opensAt], [columns[3], body.closesAt]];
      await deps.writeCells(config, second[type].title, current.row, cells);
      return res.status(200).json({ ok: true });
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 500;
      if (status === 503) logError('configuration');
      else if (status === 500) logError('backend_failure');
      return res.status(status).json({ error: 'Request failed' });
    }
  };
}
