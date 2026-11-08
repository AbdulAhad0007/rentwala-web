import 'server-only';

/**
 * Sends an email through EmailJS's REST API from the server. The private key never
 * reaches the browser. In the EmailJS dashboard → Account → Security, turn ON
 * "Allow EmailJS API for non-browser applications" and "Use Private Key".
 */
const cfg = () => ({
  serviceId: process.env.EMAILJS_SERVICE_ID,
  templateId: process.env.EMAILJS_RESET_TEMPLATE_ID,
  publicKey: process.env.EMAILJS_PUBLIC_KEY,
  privateKey: process.env.EMAILJS_PRIVATE_KEY,
});

export const emailJsConfigured = () => Object.values(cfg()).every(Boolean);

export async function sendEmail(templateParams: Record<string, string>) {
  const c = cfg();
  if (!emailJsConfigured()) throw new Error('EmailJS is not configured (EMAILJS_* in web/.env.local)');
  const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: c.serviceId,
      template_id: c.templateId,
      user_id: c.publicKey,
      accessToken: c.privateKey,
      template_params: templateParams,
    }),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`EmailJS ${res.status}: ${(await res.text()).slice(0, 200)}`);
}
