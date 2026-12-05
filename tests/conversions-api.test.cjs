const { test } = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../api/meta-contact.js');

function response() {
  return { status(code) { this.code = code; return this; }, end() { return this; } };
}

test('sends the same Contact event ID to Meta using the private environment token', async () => {
  const previousToken = process.env.META_CONVERSIONS_TOKEN;
  const previousFetch = global.fetch;
  const eventId = '3b632af1-3918-488c-9b70-341c315b9f13';
  let sent;
  process.env.META_CONVERSIONS_TOKEN = 'test-token';
  global.fetch = async (url, options) => { sent = { url, options }; return { ok: true }; };
  try {
    const res = response();
    await handler({ method: 'POST', body: { eventId, fbc: 'fb.1.123.click_123', fbp: 'fb.1.123.456' }, headers: { 'user-agent': 'Test Browser' } }, res);
    assert.equal(res.code, 204);
    assert.equal(sent.url, 'https://graph.facebook.com/v25.0/1722586392721853/events');
    assert.equal(sent.options.headers.Authorization, 'Bearer test-token');
    const event = JSON.parse(sent.options.body).data[0];
    assert.equal(event.event_id, eventId);
    assert.equal(event.event_name, 'Contact');
    assert.equal(event.user_data.client_user_agent, 'Test Browser');
    assert.equal(event.user_data.fbc, 'fb.1.123.click_123');
    assert.equal(event.user_data.fbp, 'fb.1.123.456');
    assert.equal(JSON.stringify(event).includes('test-token'), false);
  } finally {
    global.fetch = previousFetch;
    if (previousToken === undefined) delete process.env.META_CONVERSIONS_TOKEN;
    else process.env.META_CONVERSIONS_TOKEN = previousToken;
  }
});

test('rejects invalid requests without contacting Meta', async () => {
  const previousToken = process.env.META_CONVERSIONS_TOKEN;
  process.env.META_CONVERSIONS_TOKEN = 'test-token';
  try {
    const res = response();
    await handler({ method: 'POST', body: { eventId: 'invalid' }, headers: { 'user-agent': 'Test' } }, res);
    assert.equal(res.code, 400);
    const wrongMethod = response();
    await handler({ method: 'GET' }, wrongMethod);
    assert.equal(wrongMethod.code, 405);
  } finally {
    if (previousToken === undefined) delete process.env.META_CONVERSIONS_TOKEN;
    else process.env.META_CONVERSIONS_TOKEN = previousToken;
  }
});
