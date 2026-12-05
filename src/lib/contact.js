/**
 * Contact form logic, framework-free so it is unit-testable.
 * The backend is Ankit's own API (to be built): its URL comes from NEXT_PUBLIC_CONTACT_ENDPOINT at build
 * time. Until it is set, submitContact sends nothing and the UI offers a mailto fallback instead.
 */

export const CONTACT_ENDPOINT = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT || '';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Returns { field: true } for every invalid field; {} when the form is valid. */
export function validateContact({ name = '', email = '', message = '' }) {
  const errors = {};
  if (!name.trim()) errors.name = true;
  if (!EMAIL_RE.test(email.trim())) errors.email = true;
  if (!message.trim()) errors.message = true;
  return errors;
}

/**
 * POST { name, email, message } as JSON. Resolves { ok: true } or { ok: false, error } where error is
 * 'no-endpoint' | 'network' | 'http-<status>'. A filled honeypot (`company`) is dropped silently.
 */
export async function submitContact(fields, { endpoint = CONTACT_ENDPOINT, fetchImpl = globalThis.fetch } = {}) {
  if (fields.company) return { ok: true };
  if (!endpoint) return { ok: false, error: 'no-endpoint' };
  const body = JSON.stringify({ name: fields.name.trim(), email: fields.email.trim(), message: fields.message.trim() });
  try {
    const res = await fetchImpl(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body,
    });
    return res.ok ? { ok: true } : { ok: false, error: `http-${res.status}` };
  } catch {
    return { ok: false, error: 'network' };
  }
}

/** mailto: link pre-filled with what the visitor typed, for when sending is not possible. */
export function mailtoHref(to, { name = '', message = '' } = {}, subject = 'Portfolio enquiry') {
  const q = new URLSearchParams();
  q.set('subject', name.trim() ? `${subject} — ${name.trim()}` : subject);
  if (message.trim()) q.set('body', message.trim());
  return `mailto:${to}?${q.toString().replace(/\+/g, '%20')}`;
}
