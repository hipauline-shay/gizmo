export interface CartItem {
  id: string
  name: string
  size: 'small' | 'medium' | 'large'
  priceCents: number
  quantity: number
}

export function cartTotalCents(items: CartItem[]): number {
  return items.reduce((total, item) => total + item.priceCents * item.quantity, 0)
}

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`
}

export function updateQuantity(items: CartItem[], id: string, quantity: number): CartItem[] {
  return items.map((item) => (item.id === id ? { ...item, quantity } : item))
}
