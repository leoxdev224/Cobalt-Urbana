const { createSign } = require('node:crypto');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { volumen, negocio, primeraVez, fbclid } = req.body || {};
  const volumes = ['Menos de USD 1.000', 'USD 1.000 a 5.000', 'USD 5.000 a 20.000', 'Más de USD 20.000'];
  if (!volumes.includes(volumen) || typeof negocio !== 'string' || !negocio.trim() || negocio.length > 120 || !['Sí', 'No'].includes(primeraVez) || (fbclid && (typeof fbclid !== 'string' || !/^[A-Za-z0-9_-]{1,500}$/.test(fbclid)))) return res.status(400).end();
  const key = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const sheet = process.env.GOOGLE_SHEET_ID;
  if (!key || !email || !sheet) return res.status(503).end();
  try {
    const now = Math.floor(Date.now() / 1000);
    const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
    const unsigned = encode({ alg: 'RS256', typ: 'JWT' }) + '.' + encode({ iss: email, scope: 'https://www.googleapis.com/auth/spreadsheets', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 });
    const assertion = unsigned + '.' + createSign('RSA-SHA256').update(unsigned).sign(key.replace(/\\n/g, '\n'), 'base64url');
    const auth = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }), signal: AbortSignal.timeout(8000) });
    if (!auth.ok) return res.status(502).end();
    const { access_token } = await auth.json();
    const url = 'https://sheets.googleapis.com/v4/spreadsheets/' + encodeURIComponent(sheet) + '/values/' + encodeURIComponent("'Hoja 1'!A:E") + ':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS';
    const saved = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + access_token, 'Content-Type': 'application/json' }, body: JSON.stringify({ values: [[new Date().toISOString(), volumen, negocio.trim(), primeraVez, fbclid || '']] }), signal: AbortSignal.timeout(8000) });
    return res.status(saved.ok ? 204 : 502).end();
  } catch { return res.status(502).end(); }
};
