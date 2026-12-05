module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const token = process.env.META_CONVERSIONS_TOKEN;
  if (!token) return res.status(503).end();
  const eventId = req.body && req.body.eventId;
  if (typeof eventId !== 'string' || !/^[a-f0-9-]{36}$/i.test(eventId)) return res.status(400).end();
  const userAgent = req.headers['user-agent'];
  if (typeof userAgent !== 'string' || !userAgent || userAgent.length > 1024) return res.status(400).end();
  const userData = { client_user_agent: userAgent };
  for (const name of ['fbc', 'fbp']) {
    const value = req.body[name];
    if (typeof value === 'string' && value.length <= 600 && /^fb\.\d+\.\d+\.[A-Za-z0-9_-]+$/.test(value)) userData[name] = value;
  }
  const event = {
    event_name: 'Contact',
    event_time: Math.floor(Date.now() / 1000),
    event_id: eventId,
    action_source: 'website',
    event_source_url: 'https://cobalt-urbana.vercel.app/',
    user_data: userData,
    custom_data: { contact_channel: 'telegram' }
  };
  try {
    const response = await fetch('https://graph.facebook.com/v25.0/1722586392721853/events', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: [event] }),
      signal: AbortSignal.timeout(5000)
    });
    return res.status(response.ok ? 204 : 502).end();
  } catch {
    return res.status(502).end();
  }
};
