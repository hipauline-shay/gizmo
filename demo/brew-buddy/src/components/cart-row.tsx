import { formatPrice, type CartItem } from '../lib/cart'

interface CartRowProps {
  item: CartItem
  onChangeQuantity: (quantity: number) => void
}

export const CartRow = ({ item, onChangeQuantity }: CartRowProps) => (
  <li className="cart-row">
    <span>
      {item.name} ({item.size})
    </span>
    <div className="quantity">
      <div onClick={() => onChangeQuantity(item.quantity - 1)}>-</div>
      <span>{item.quantity}</span>
      <div onClick={() => onChangeQuantity(item.quantity + 1)}>+</div>
    </div>
    <span>{formatPrice(item.priceCents * item.quantity)}</span>
  </li>
)
