// Shared by every form on the site (page forms and the call back popup).
// Builds one tidy payload, sends it to Web3Forms (which emails the studio), then announces `elara:sent`
// so the success popup (SuccessDialog.astro) can open on any page.

export type Sent = { name: string; phone: string; kind: Kind };
type Kind = 'enquiry' | 'callback';

// Field name in the form -> label shown in the email (Web3Forms prints the keys as written)
const LABELS: Record<string, string> = {
  name: 'Name',
  phone: 'Phone',
  email: 'Email',
  location: 'Location',
  home_type: 'Type of home',
  requirement: 'Looking for',
  message: 'Message',
};

export async function sendToStudio(form: HTMLFormElement, kind: Kind, endpoint: string): Promise<Sent> {
  const data = new FormData(form);
  const get = (k: string) => String(data.get(k) ?? '').trim();
  const name = get('name');
  const phone = get('phone');
  const email = get('email');
  const accessKey = get('access_key');
  if (!accessKey) throw new Error('missing access key');

  const payload: Record<string, string> = {
    access_key: accessKey,
    subject: `${kind === 'callback' ? 'Call back request' : 'New enquiry'}: ${name || 'Website visitor'} (${phone})`,
    from_name: 'Elara Interiors website',
    'Request type': kind === 'callback' ? 'Call back request (popup)' : 'Enquiry form',
  };
  if (email) payload.replyto = email; // "Reply" in Gmail goes straight to the customer
  for (const [field, label] of Object.entries(LABELS)) {
    const v = get(field);
    if (v) payload[label] = v;
  }
  payload['Sent from page'] = location.href;
  payload['Sent at'] = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || out.success === false) throw new Error(out.message || String(res.status));

  const sent: Sent = { name: name.split(/\s+/)[0] ?? '', phone, kind };
  window.dispatchEvent(new CustomEvent<Sent>('elara:sent', { detail: sent }));
  return sent;
}
