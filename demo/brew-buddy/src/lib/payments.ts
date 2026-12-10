export interface PaymentResult {
  orderId: string
  pickupTime: string
}

export async function chargeCard(token: string, amountCents: number): Promise<PaymentResult> {
  const response = await fetch('/api/pay', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, amountCents }),
  })
  return response.json()
}
