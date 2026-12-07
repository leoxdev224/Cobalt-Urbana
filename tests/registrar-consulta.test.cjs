const { test } = require('node:test');
const assert = require('node:assert/strict');
const { generateKeyPairSync } = require('node:crypto');
const handler = require('../api/registrar-consulta');

test('guarda respuestas como valores de texto en la hoja', async () => {
  const previous = { ...process.env };
  const originalFetch = global.fetch;
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048, privateKeyEncoding: { type: 'pkcs8', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } });
  process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY = privateKey;
  process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL = 'service@example.com';
  process.env.GOOGLE_SHEET_ID = 'sheet-id';
  let row;
  global.fetch = async (url, options) => {
    if (url.includes('oauth2.googleapis.com')) return { ok: true, json: async () => ({ access_token: 'test' }) };
    assert.match(url, /valueInputOption=RAW/);
    row = JSON.parse(options.body).values[0];
    return { ok: true };
  };
  try {
    const res = { status(code) { this.code = code; return this; }, end() { return this; } };
    await handler({ method: 'POST', body: { volumen: 'Menos de USD 1.000', negocio: '=texto', primeraVez: 'Sí', fbclid: 'clic123' } }, res);
    assert.equal(res.code, 204);
    assert.deepEqual(row.slice(1), ['Menos de USD 1.000', '=texto', 'Sí', 'clic123']);
  } finally { global.fetch = originalFetch; process.env = previous; }
});
