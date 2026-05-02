export type AdminContactMessageRow = {
  id: number
  createdAt: string
  name: string
  email: string
  phone: string | null
  subject: string | null
  message: string
  read: boolean
}

export function normalizeContactMessageRow(x: unknown): AdminContactMessageRow | null {
  if (!x || typeof x !== 'object') return null
  const o = x as Record<string, unknown>
  const id = typeof o.id === 'number' ? o.id : Number(o.id)
  if (!Number.isFinite(id)) return null
  const createdAt = typeof o.createdAt === 'string' ? o.createdAt : ''
  return {
    id,
    createdAt,
    name: typeof o.name === 'string' ? o.name : '',
    email: typeof o.email === 'string' ? o.email : '',
    phone: typeof o.phone === 'string' ? o.phone : null,
    subject: typeof o.subject === 'string' ? o.subject : null,
    message: typeof o.message === 'string' ? o.message : '',
    read: Boolean(o.read),
  }
}
