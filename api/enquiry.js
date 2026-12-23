'use strict';

const MAX_BODY_BYTES = 4096;
const SERVICES = new Set([
  'Affiliates',
  'Shop management',
  'Content',
  'Paid ads',
  'Live selling',
  'Other',
]);
const TIMINGS = new Set([
  'As soon as possible',
  'Within a month',
  'Just getting prices',
]);

function sendJson(res, status, body) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  return res.status(status).json(body);
}

function isSameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  const host = req.headers.host;
  const forwardedProto = req.headers['x-forwarded-proto'];
  const protocol = (typeof forwardedProto === 'string' ? forwardedProto.split(',')[0] : 'https').trim() || 'https';

  try {
    return new URL(origin).origin === new URL(`${protocol}://${host}`).origin;
  } catch {
    return false;
  }
}

function parseJson(value) {
  if (typeof value === 'string' || Buffer.isBuffer(value)) return JSON.parse(value.toString());
  if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  throw new Error('Invalid JSON body');
}

function readBody(req) {
  if (req.body !== undefined) return Promise.resolve(parseJson(req.body));

  return new Promise((resolve, reject) => {
    let size = 0;
    let tooLarge = false;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        tooLarge = true;
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (tooLarge) return reject(new Error('Request body too large'));
      try {
        resolve(parseJson(Buffer.concat(chunks)));
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

function validateString(value, maximum) {
  return typeof value === 'string' && value.length <= maximum;
}

function validateEnquiry(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  if (!SERVICES.has(body.service) || !TIMINGS.has(body.timing)) return null;
  if (!validateString(body.note, 600) || !validateString(body.name, 100)
    || !validateString(body.mobile, 20) || !validateString(body.email, 254)) return null;

  const name = body.name.trim();
  const mobile = body.mobile.trim();
  const email = body.email.trim();
  const mobileDigits = mobile.replace(/[\s()-]/g, '');

  if (!name || !/^\+?\d{10,15}$/.test(mobileDigits)
    || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return null;

  return {
    service: body.service,
    timing: body.timing,
    note: body.note.trim(),
    name,
    mobile,
    email,
  };
}

function escapeHtml(value) {
  return value.replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function notificationText(enquiry) {
  const field = (label, value) => `<b>${label}:</b> ${escapeHtml(value || 'None')}`;
  return [
    '<b>New website enquiry</b>',
    field('Service', enquiry.service),
    field('Timing', enquiry.timing),
    field('Note', enquiry.note),
    field('Name', enquiry.name),
    field('Mobile', enquiry.mobile),
    field('Email', enquiry.email),
  ].join('\n');
}

const handler = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }
  if (!isSameOrigin(req)) return sendJson(res, 403, { error: 'Invalid origin.' });
  if (Number(req.headers['content-length']) > MAX_BODY_BYTES) {
    return sendJson(res, 413, { error: 'Request body too large.' });
  }
  if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
    return sendJson(res, 415, { error: 'Content-Type must be application/json.' });
  }

  let body;
  try {
    body = await readBody(req);
  } catch {
    return sendJson(res, 400, { error: 'Invalid request body.' });
  }

  if (Object.hasOwn(body, '_gotcha')
    && (typeof body._gotcha !== 'string' || body._gotcha.trim())) {
    return sendJson(res, 400, { error: 'Unable to send enquiry.' });
  }

  const enquiry = validateEnquiry(body);
  if (!enquiry) return sendJson(res, 400, { error: 'Please check the enquiry details and try again.' });

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TOCKIT_ENQUIRY_CHAT_ID;
  if (!token || !chatId) return sendJson(res, 500, { error: 'Unable to send enquiry.' });

  try {
    const telegramResponse = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: notificationText(enquiry),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });
    if (!telegramResponse.ok) throw new Error('Telegram notification failed');
  } catch {
    return sendJson(res, 502, { error: 'Unable to send enquiry.' });
  }

  return sendJson(res, 200, { ok: true });
};

module.exports = handler;
module.exports.config = { api: { bodyParser: false } };
