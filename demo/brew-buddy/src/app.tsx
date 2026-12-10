import { useState } from 'react'
import { CheckoutScreen } from './screens/checkout-screen'
import { MenuScreen } from './screens/menu-screen'
import type { CartItem } from './lib/cart'

export const App = () => {
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCheckingOut, setIsCheckingOut] = useState(false)

  if (isCheckingOut) return <CheckoutScreen initialItems={cart} cardToken="saved-card" />

  return (
    <>
      <MenuScreen onAdd={(item) => setCart([...cart, item])} />
      <button onClick={() => setIsCheckingOut(true)}>Checkout ({cart.length})</button>
    </>
  )
}
