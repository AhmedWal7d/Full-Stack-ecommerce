/** رد `POST /api/web/checkout/payment-intent` */
export type CreatePaymentIntentResponse = {
  clientSecret?: string | null
  publishableKey: string
  amountMinor: number
  currency: string
  hostedCheckoutUrl: string
  sessionId: string
}
