export type WebAboutResponse = {
  title: string
  body: string
}

export type ContactSubmitPayload = {
  name: string
  email: string
  phone?: string
  subject?: string
  message: string
}
