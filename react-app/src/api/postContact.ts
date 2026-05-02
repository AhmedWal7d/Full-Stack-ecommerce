import type { ContactSubmitPayload } from '../types/site'

function apiBase(): string {
  const fromEnv = import.meta.env.VITE_API_BASE_URL as string | undefined
  return fromEnv?.replace(/\/$/, '') ?? ''
}

export async function postContact(payload: ContactSubmitPayload): Promise<void> {
  const base = apiBase()
  const res = await fetch(`${base}/api/web/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      name: payload.name,
      email: payload.email,
      phone: payload.phone ?? null,
      subject: payload.subject ?? null,
      message: payload.message,
    }),
  })
  if (!res.ok) {
    let msg = `Contact API failed: ${res.status}`
    try {
      const j = (await res.json()) as { message?: string }
      if (j.message) msg = j.message
    } catch {
      /* ignore */
    }
    throw new Error(msg)
  }
}
