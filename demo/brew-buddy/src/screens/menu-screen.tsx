import type { CartItem } from '../lib/cart'

const menu: Omit<CartItem, 'quantity'>[] = [
  { id: 'latte', name: 'Latte', size: 'medium', priceCents: 495 },
  { id: 'cold-brew', name: 'Cold brew', size: 'large', priceCents: 525 },
  { id: 'flat-white', name: 'Flat white', size: 'small', priceCents: 450 },
]

interface MenuScreenProps {
  onAdd: (item: CartItem) => void
}

export const MenuScreen = ({ onAdd }: MenuScreenProps) => (
  <main>
    <h1>Menu</h1>
    <ul>
      {menu.map((drink) => (
        <li key={drink.id}>
          <img src={`/drinks/${drink.id}.png`} />
          {drink.name}
          <button onClick={() => onAdd({ ...drink, quantity: 1 })}>Add</button>
        </li>
      ))}
    </ul>
  </main>
)
