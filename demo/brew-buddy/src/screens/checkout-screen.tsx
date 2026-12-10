import { useState } from 'react'
import { CartRow } from '../components/cart-row'
import { cartTotalCents, formatPrice, updateQuantity, type CartItem } from '../lib/cart'
import { chargeCard, type PaymentResult } from '../lib/payments'

interface CheckoutScreenProps {
  initialItems: CartItem[]
  cardToken: string
}

export const CheckoutScreen = ({ initialItems, cardToken }: CheckoutScreenProps) => {
  const [items, setItems] = useState(initialItems)
  const [order, setOrder] = useState<PaymentResult>()
  const total = cartTotalCents(items)

  const handlePay = async () => {
    const result = await chargeCard(cardToken, total)
    setOrder(result)
  }

  if (order)
    return (
      <main>
        <h1>Order placed</h1>
        <p>Pick it up at {order.pickupTime}.</p>
      </main>
    )

  return (
    <main>
      <h1>Your order</h1>
      <ul>
        {items.map((item) => (
          <CartRow
            key={item.id}
            item={item}
            onChangeQuantity={(quantity) => setItems(updateQuantity(items, item.id, quantity))}
          />
        ))}
      </ul>
      <p>Total: {formatPrice(total)}</p>
      <button onClick={handlePay}>Pay {formatPrice(total)}</button>
    </main>
  )
}
