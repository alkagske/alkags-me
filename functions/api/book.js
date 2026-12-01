/*
 * POST /api/book: the booking form on alkags.me.
 *
 * Settings (Cloudflare Pages > Settings > Variables and secrets):
 *   RESEND_API_KEY        secret, from resend.com (required to send)
 *   BOOKING_TO            the address that receives bookings (required)
 *   BOOKING_FROM          a sender on a domain verified in Resend,
 *                         for example "alkags.me <bookings@alkags.me>" (required)
 *   TURNSTILE_SECRET_KEY  secret, from Cloudflare Turnstile (optional; when set,
 *                         every submission must pass the Turnstile check)
 *
 * No database: each booking is emailed to Al and nothing is stored.
 */

const LIMITS = { name: 120, organisation: 160, email: 254, purpose: 60, message: 5000 };
const PURPOSES = ['A keynote or talk', 'Advisory work', 'A board conversation', 'Chanzo', 'An interview'];
const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;

export const MESSAGES = {
  sent: 'Thank you. Al will reply within two working days.',
  invalid: 'Please add your name, a valid email address and a message, then send again.',
  spam: 'We could not confirm that this came from a person. Please reload the page and try again.',
  failed: 'Your message could not be sent just now. Please try again in a few minutes.'
};

function wantsJson(request) {
  return (request.headers.get('Accept') || '').includes('application/json');
}

function reply(request, status, key, fields) {
  if (wantsJson(request)) {
    return new Response(JSON.stringify({ ok: status === 200, message: MESSAGES[key], fields: fields || [] }), {
      status,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }
  // Without JavaScript the browser posted the form directly: send it back to the page.
  const url = new URL(request.url);
  return Response.redirect(`${url.origin}/?booking=${key}#book`, 303);
}

function clean(value, max) {
  return String(value == null ? '' : value).replace(/\r\n?/g, '\n').trim().slice(0, max);
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function validate(form) {
  const data = {
    name: clean(form.get('name'), LIMITS.name),
    organisation: clean(form.get('organisation'), LIMITS.organisation),
    email: clean(form.get('email'), LIMITS.email),
    purpose: clean(form.get('purpose'), LIMITS.purpose),
    message: clean(form.get('message'), LIMITS.message)
  };
  const bad = [];
  if (!data.name) bad.push('name');
  if (!EMAIL_RE.test(data.email)) bad.push('email');
  if (!data.message) bad.push('message');
  if (!PURPOSES.includes(data.purpose)) data.purpose = 'Not stated';
  return { data, bad };
}

async function passesTurnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET_KEY) return true;
  if (!token) return false;
  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET_KEY);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const out = await res.json();
    return out.success === true;
  } catch (e) {
    return false;
  }
}

async function sendEmail(env, d) {
  const lines = [
    `Name: ${d.name}`,
    `Organisation: ${d.organisation || 'Not given'}`,
    `Email: ${d.email}`,
    `What for: ${d.purpose}`,
    '',
    d.message
  ];
  const html = '<table cellpadding="6" style="font-family:Georgia,serif;font-size:16px">' +
    [['Name', d.name], ['Organisation', d.organisation || 'Not given'], ['Email', d.email], ['What for', d.purpose]]
      .map(([k, v]) => `<tr><td style="color:#6E6B63">${k}</td><td>${escapeHtml(v)}</td></tr>`).join('') +
    `</table><p style="font-family:Georgia,serif;font-size:16px;white-space:pre-wrap">${escapeHtml(d.message)}</p>`;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.BOOKING_FROM,
      to: [env.BOOKING_TO],
      reply_to: d.email,
      subject: `Booking request: ${d.purpose}, from ${d.name}`.slice(0, 200),
      text: lines.join('\n'),
      html
    })
  });
  return res.ok;
}

export async function onRequestPost({ request, env }) {
  let form;
  try {
    form = await request.formData();
  } catch (e) {
    return reply(request, 400, 'invalid');
  }

  // Honeypot: people never see this field, so anything in it came from a bot.
  // Answer as if it worked, so the bot learns nothing.
  if (clean(form.get('website'), 500)) return reply(request, 200, 'sent');

  const { data, bad } = validate(form);
  if (bad.length) return reply(request, 422, 'invalid', bad);

  const ip = request.headers.get('CF-Connecting-IP');
  if (!(await passesTurnstile(env, form.get('cf-turnstile-response'), ip))) return reply(request, 403, 'spam');

  if (!env.RESEND_API_KEY || !env.BOOKING_TO || !env.BOOKING_FROM) return reply(request, 503, 'failed');
  try {
    if (!(await sendEmail(env, data))) return reply(request, 502, 'failed');
  } catch (e) {
    return reply(request, 502, 'failed');
  }
  return reply(request, 200, 'sent');
}

export async function onRequest({ request }) {
  return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
}
