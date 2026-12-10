import type { SavedReport } from '../services/report-store'

// A real Gizmo report (Grok, 12/10/2026) on demo/brew-buddy, a made-up coffee app with gaps on purpose.
// Shown before someone adds a key, so they can see what Gizmo gives them.
export const sampleReport: SavedReport = {
  current: {
    areas: [
      {
        id: 'fef4018e-09f8-4daa-bfbc-d1bc8acb2f67',
        label: 'Checkout',
        analysis: {
          featureName: 'Checkout',
          summary:
            'A shopper arrives on checkout with a cart and a card token already supplied. They can change quantities, see a running total, and tap Pay, which sends the token and amount to /api/pay. If that call returns any result, the screen switches to “Order placed” and a pickup time; loading, failure, and empty-cart paths are not in this code.',
          confidence: 'medium',
          whatsWorking: [
            {
              text: 'The checkout screen lists each item’s name, size, quantity, and line price, plus a cart total.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 29,
                  endLine: 43,
                },
                {
                  file: 'src/components/cart-row.tsx',
                  startLine: 8,
                  endLine: 19,
                },
              ],
            },
            {
              text: 'Plus and minus update that item’s quantity and the displayed total recalculates from the new quantities.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 14,
                  endLine: 14,
                },
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 37,
                  endLine: 37,
                },
                {
                  file: 'src/lib/cart.ts',
                  startLine: 9,
                  endLine: 19,
                },
              ],
            },
            {
              text: 'Pay sends the supplied card token and the current total in cents to /api/pay.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 16,
                  endLine: 18,
                },
                {
                  file: 'src/lib/payments.ts',
                  startLine: 6,
                  endLine: 12,
                },
              ],
            },
            {
              text: 'After a payment result is stored, the cart is replaced by an “Order placed” message that shows the returned pickup time.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 21,
                  endLine: 27,
                },
              ],
            },
            {
              text: 'Prices are shown as dollars with two decimal places, converted from cents.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/lib/cart.ts',
                  startLine: 13,
                  endLine: 15,
                },
              ],
            },
          ],
          states: [
            {
              name: 'Loading',
              status: 'missing',
              description:
                'Nothing indicates that payment is in progress. Pay stays available and the cart stays on screen until a result arrives.',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 16,
                  endLine: 19,
                },
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 42,
                  endLine: 42,
                },
              ],
            },
            {
              name: 'Empty',
              status: 'missing',
              description:
                'An empty item list still shows “Your order,” a $0.00 total, and Pay. There is no empty-cart message.',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 29,
                  endLine: 43,
                },
              ],
            },
            {
              name: 'Error',
              status: 'missing',
              description:
                'The pay call is not checked for a failed response or network failure, and there is no error message or retry.',
              evidence: [
                {
                  file: 'src/lib/payments.ts',
                  startLine: 6,
                  endLine: 12,
                },
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 16,
                  endLine: 18,
                },
              ],
            },
            {
              name: 'Success',
              status: 'implemented',
              description:
                'A stored payment result replaces the cart with “Order placed” and the pickup time.',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 21,
                  endLine: 27,
                },
              ],
            },
            {
              name: 'Disabled',
              status: 'missing',
              description:
                'Pay is never disabled, including while a charge is in flight or when the total is $0. Quantity can also be reduced with no minimum.',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 42,
                  endLine: 42,
                },
                {
                  file: 'src/components/cart-row.tsx',
                  startLine: 14,
                  endLine: 16,
                },
                {
                  file: 'src/lib/cart.ts',
                  startLine: 17,
                  endLine: 19,
                },
              ],
            },
          ],
          risks: [
            {
              text: 'The team still needs to decide whether lowering quantity to zero removes the line or leaves a $0 item that can be paid.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/lib/cart.ts',
                  startLine: 17,
                  endLine: 19,
                },
                {
                  file: 'src/components/cart-row.tsx',
                  startLine: 14,
                  endLine: 16,
                },
              ],
            },
            {
              text: 'This screen cannot change or review the card; it only receives a token. Whether payment method belongs on checkout is undecided in this code.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 6,
                  endLine: 9,
                },
              ],
            },
            {
              text: 'Success copy assumes pickup only. No delivery or other fulfillment choice is shown.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 24,
                  endLine: 25,
                },
              ],
            },
          ],
          uxConcerns: [
            {
              text: 'Quantity plus and minus are clickable text blocks, not buttons, so keyboard and screen-reader users may not be able to change quantity.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/components/cart-row.tsx',
                  startLine: 13,
                  endLine: 17,
                },
              ],
            },
            {
              text: 'The success screen omits the order number and the items purchased, even though an order id is part of the payment result.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 21,
                  endLine: 27,
                },
                {
                  file: 'src/lib/payments.ts',
                  startLine: 1,
                  endLine: 4,
                },
              ],
            },
          ],
          missingStates: [
            {
              text: 'There is no empty-cart state; customers with no items still see a total and a pay control.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 29,
                  endLine: 43,
                },
              ],
            },
            {
              text: 'Pay and the quantity controls are never disabled, including for a zero total or while payment is underway.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 42,
                  endLine: 42,
                },
                {
                  file: 'src/lib/cart.ts',
                  startLine: 17,
                  endLine: 19,
                },
              ],
            },
          ],
          openQuestions: [
            {
              text: 'The screen, route, or parent that opens checkout and supplies the cart and card token is not in the provided files.',
              confidence: 'unclear',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 6,
                  endLine: 11,
                },
              ],
            },
            {
              text: 'The /api/pay success and failure contract is not in the provided files, so a failed charge cannot be distinguished from a real order here.',
              confidence: 'unclear',
              evidence: [
                {
                  file: 'src/lib/payments.ts',
                  startLine: 6,
                  endLine: 12,
                },
              ],
            },
            {
              text: 'Whether the card token is collected, validated, or authorized before this screen is not shown.',
              confidence: 'unclear',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 6,
                  endLine: 9,
                },
              ],
            },
          ],
          technicalNotes: [
            {
              text: 'chargeCard always reads the response body as JSON and does not check whether the request succeeded.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/lib/payments.ts',
                  startLine: 6,
                  endLine: 12,
                },
              ],
            },
            {
              text: 'Any stored result is treated as a placed order. A truthy error body would still show “Order placed,” with a blank pickup time if that field is missing.',
              confidence: 'likely',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 16,
                  endLine: 26,
                },
              ],
            },
            {
              text: 'updateQuantity writes whatever number it is given, including zero and negative, and the total uses that number.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/lib/cart.ts',
                  startLine: 9,
                  endLine: 19,
                },
              ],
            },
          ],
          nextSteps: [
            {
              title: 'Stop failed and repeated payments from looking successful',
              detail:
                'Customers can be charged more than once or see Order placed when payment did not succeed.',
              userImpact: 'high',
              effort: 'medium',
              required: false,
              evidence: [
                {
                  file: 'src/lib/payments.ts',
                  startLine: 6,
                  endLine: 12,
                },
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 16,
                  endLine: 27,
                },
              ],
            },
            {
              title: 'Block pay on an empty or invalid cart',
              detail:
                'A zero or negative total can still be submitted, which will confuse customers and payment records.',
              userImpact: 'high',
              effort: 'low',
              required: false,
              evidence: [
                {
                  file: 'src/lib/cart.ts',
                  startLine: 17,
                  endLine: 19,
                },
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 41,
                  endLine: 42,
                },
              ],
            },
            {
              title: 'Show a receipt after payment',
              detail:
                'Customers only see a pickup time, not the order number or what they bought, so they cannot confirm the purchase.',
              userImpact: 'medium',
              effort: 'low',
              required: false,
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 21,
                  endLine: 27,
                },
                {
                  file: 'src/lib/payments.ts',
                  startLine: 1,
                  endLine: 4,
                },
              ],
            },
          ],
          perspectives: {
            designer: {
              designSystem: [
                {
                  text: 'These files define no colors, type scale, or spacing tokens—only the class names cart-row and quantity—so visual consistency cannot be judged from this code.',
                  confidence: 'confirmed',
                  evidence: [
                    {
                      file: 'src/components/cart-row.tsx',
                      startLine: 9,
                      endLine: 17,
                    },
                  ],
                },
              ],
            },
            pm: {
              mvpMustFix: [
                {
                  text: 'Refuse checkout when the cart is empty or any quantity is not a positive number, so a $0 or nonsense order cannot be paid.',
                  confidence: 'confirmed',
                  evidence: [
                    {
                      file: 'src/lib/cart.ts',
                      startLine: 9,
                      endLine: 19,
                    },
                    {
                      file: 'src/screens/checkout-screen.tsx',
                      startLine: 41,
                      endLine: 42,
                    },
                  ],
                },
                {
                  text: 'After a successful charge, show the order id and purchased items so the customer and support can confirm what was bought.',
                  confidence: 'confirmed',
                  evidence: [
                    {
                      file: 'src/screens/checkout-screen.tsx',
                      startLine: 21,
                      endLine: 27,
                    },
                    {
                      file: 'src/lib/payments.ts',
                      startLine: 1,
                      endLine: 4,
                    },
                  ],
                },
              ],
            },
            stakeholder: {
              launchSummary:
                'Checkout can review a cart, change quantities, and send a card charge, then show a pickup time. It is not ready to launch because a failed or repeated payment can still look like a completed order.',
              launchGoal: 'Let a customer pay for a prepared order and know when to pick it up.',
              launchBlockers: [
                {
                  text: 'A failed payment is not surfaced, and Pay can be tapped again while a charge is already in flight, so customers may be charged incorrectly or told an order was placed when it was not.',
                  confidence: 'confirmed',
                  evidence: [
                    {
                      file: 'src/lib/payments.ts',
                      startLine: 6,
                      endLine: 12,
                    },
                    {
                      file: 'src/screens/checkout-screen.tsx',
                      startLine: 16,
                      endLine: 27,
                    },
                  ],
                },
              ],
            },
          },
        },
        meta: {
          selectionLabel: 'checkout',
          includedFiles: 4,
          excludedFiles: 0,
          truncatedFiles: 0,
          maskedSecrets: 0,
          model: 'grok-4.7',
          costUsd: 0.046254,
          changedDuringScan: false,
        },
        context: {
          rootPath: '/brew-buddy',
          maskedSecrets: 0,
          selectionLabel: 'src/screens/checkout-screen.tsx',
          files: [
            {
              relativePath: 'src/screens/checkout-screen.tsx',
              content:
                "import { useState } from 'react'\nimport { CartRow } from '../components/cart-row'\nimport { cartTotalCents, formatPrice, updateQuantity, type CartItem } from '../lib/cart'\nimport { chargeCard, type PaymentResult } from '../lib/payments'\n\ninterface CheckoutScreenProps {\n  initialItems: CartItem[]\n  cardToken: string\n}\n\nexport const CheckoutScreen = ({ initialItems, cardToken }: CheckoutScreenProps) => {\n  const [items, setItems] = useState(initialItems)\n  const [order, setOrder] = useState<PaymentResult>()\n  const total = cartTotalCents(items)\n\n  const handlePay = async () => {\n    const result = await chargeCard(cardToken, total)\n    setOrder(result)\n  }\n\n  if (order)\n    return (\n      <main>\n        <h1>Order placed</h1>\n        <p>Pick it up at {order.pickupTime}.</p>\n      </main>\n    )\n\n  return (\n    <main>\n      <h1>Your order</h1>\n      <ul>\n        {items.map((item) => (\n          <CartRow\n            key={item.id}\n            item={item}\n            onChangeQuantity={(quantity) => setItems(updateQuantity(items, item.id, quantity))}\n          />\n        ))}\n      </ul>\n      <p>Total: {formatPrice(total)}</p>\n      <button onClick={handlePay}>Pay {formatPrice(total)}</button>\n    </main>\n  )\n}\n",
              numberedContent:
                "   1| import { useState } from 'react'\n   2| import { CartRow } from '../components/cart-row'\n   3| import { cartTotalCents, formatPrice, updateQuantity, type CartItem } from '../lib/cart'\n   4| import { chargeCard, type PaymentResult } from '../lib/payments'\n   5| \n   6| interface CheckoutScreenProps {\n   7|   initialItems: CartItem[]\n   8|   cardToken: string\n   9| }\n  10| \n  11| export const CheckoutScreen = ({ initialItems, cardToken }: CheckoutScreenProps) => {\n  12|   const [items, setItems] = useState(initialItems)\n  13|   const [order, setOrder] = useState<PaymentResult>()\n  14|   const total = cartTotalCents(items)\n  15| \n  16|   const handlePay = async () => {\n  17|     const result = await chargeCard(cardToken, total)\n  18|     setOrder(result)\n  19|   }\n  20| \n  21|   if (order)\n  22|     return (\n  23|       <main>\n  24|         <h1>Order placed</h1>\n  25|         <p>Pick it up at {order.pickupTime}.</p>\n  26|       </main>\n  27|     )\n  28| \n  29|   return (\n  30|     <main>\n  31|       <h1>Your order</h1>\n  32|       <ul>\n  33|         {items.map((item) => (\n  34|           <CartRow\n  35|             key={item.id}\n  36|             item={item}\n  37|             onChangeQuantity={(quantity) => setItems(updateQuantity(items, item.id, quantity))}\n  38|           />\n  39|         ))}\n  40|       </ul>\n  41|       <p>Total: {formatPrice(total)}</p>\n  42|       <button onClick={handlePay}>Pay {formatPrice(total)}</button>\n  43|     </main>\n  44|   )\n  45| }\n  46| ",
              truncated: false,
              reason: 'selected',
            },
            {
              relativePath: 'src/components/cart-row.tsx',
              content:
                'import { formatPrice, type CartItem } from \'../lib/cart\'\n\ninterface CartRowProps {\n  item: CartItem\n  onChangeQuantity: (quantity: number) => void\n}\n\nexport const CartRow = ({ item, onChangeQuantity }: CartRowProps) => (\n  <li className="cart-row">\n    <span>\n      {item.name} ({item.size})\n    </span>\n    <div className="quantity">\n      <div onClick={() => onChangeQuantity(item.quantity - 1)}>-</div>\n      <span>{item.quantity}</span>\n      <div onClick={() => onChangeQuantity(item.quantity + 1)}>+</div>\n    </div>\n    <span>{formatPrice(item.priceCents * item.quantity)}</span>\n  </li>\n)\n',
              numberedContent:
                '   1| import { formatPrice, type CartItem } from \'../lib/cart\'\n   2| \n   3| interface CartRowProps {\n   4|   item: CartItem\n   5|   onChangeQuantity: (quantity: number) => void\n   6| }\n   7| \n   8| export const CartRow = ({ item, onChangeQuantity }: CartRowProps) => (\n   9|   <li className="cart-row">\n  10|     <span>\n  11|       {item.name} ({item.size})\n  12|     </span>\n  13|     <div className="quantity">\n  14|       <div onClick={() => onChangeQuantity(item.quantity - 1)}>-</div>\n  15|       <span>{item.quantity}</span>\n  16|       <div onClick={() => onChangeQuantity(item.quantity + 1)}>+</div>\n  17|     </div>\n  18|     <span>{formatPrice(item.priceCents * item.quantity)}</span>\n  19|   </li>\n  20| )\n  21| ',
              truncated: false,
              reason: 'import',
            },
            {
              relativePath: 'src/lib/cart.ts',
              content:
                "export interface CartItem {\n  id: string\n  name: string\n  size: 'small' | 'medium' | 'large'\n  priceCents: number\n  quantity: number\n}\n\nexport function cartTotalCents(items: CartItem[]): number {\n  return items.reduce((total, item) => total + item.priceCents * item.quantity, 0)\n}\n\nexport function formatPrice(cents: number): string {\n  return `$${(cents / 100).toFixed(2)}`\n}\n\nexport function updateQuantity(items: CartItem[], id: string, quantity: number): CartItem[] {\n  return items.map((item) => (item.id === id ? { ...item, quantity } : item))\n}\n",
              numberedContent:
                "   1| export interface CartItem {\n   2|   id: string\n   3|   name: string\n   4|   size: 'small' | 'medium' | 'large'\n   5|   priceCents: number\n   6|   quantity: number\n   7| }\n   8| \n   9| export function cartTotalCents(items: CartItem[]): number {\n  10|   return items.reduce((total, item) => total + item.priceCents * item.quantity, 0)\n  11| }\n  12| \n  13| export function formatPrice(cents: number): string {\n  14|   return `$${(cents / 100).toFixed(2)}`\n  15| }\n  16| \n  17| export function updateQuantity(items: CartItem[], id: string, quantity: number): CartItem[] {\n  18|   return items.map((item) => (item.id === id ? { ...item, quantity } : item))\n  19| }\n  20| ",
              truncated: false,
              reason: 'import',
            },
            {
              relativePath: 'src/lib/payments.ts',
              content:
                "export interface PaymentResult {\n  orderId: string\n  pickupTime: string\n}\n\nexport async function chargeCard(token: string, amountCents: number): Promise<PaymentResult> {\n  const response = await fetch('/api/pay', {\n    method: 'POST',\n    headers: { 'Content-Type': 'application/json' },\n    body: JSON.stringify({ token, amountCents }),\n  })\n  return response.json()\n}\n",
              numberedContent:
                "   1| export interface PaymentResult {\n   2|   orderId: string\n   3|   pickupTime: string\n   4| }\n   5| \n   6| export async function chargeCard(token: string, amountCents: number): Promise<PaymentResult> {\n   7|   const response = await fetch('/api/pay', {\n   8|     method: 'POST',\n   9|     headers: { 'Content-Type': 'application/json' },\n  10|     body: JSON.stringify({ token, amountCents }),\n  11|   })\n  12|   return response.json()\n  13| }\n  14| ",
              truncated: false,
              reason: 'import',
            },
          ],
          excludedFiles: [],
          truncatedFiles: [],
          totalChars: 2740,
          skippedSelectedFiles: [],
          flowQuestion: 'checkout',
        },
        selectionPaths: ['/brew-buddy/src/screens/checkout-screen.tsx'],
        flowQuestion: 'checkout',
      },
    ],
    specComparisons: {},
  },
  panel: {
    areas: [
      {
        id: 'fef4018e-09f8-4daa-bfbc-d1bc8acb2f67',
        label: 'Checkout',
        analysis: {
          featureName: 'Checkout',
          summary:
            'A shopper arrives on checkout with a cart and a card token already supplied. They can change quantities, see a running total, and tap Pay, which sends the token and amount to /api/pay. If that call returns any result, the screen switches to “Order placed” and a pickup time; loading, failure, and empty-cart paths are not in this code.',
          confidence: 'medium',
          whatsWorking: [
            {
              text: 'The checkout screen lists each item’s name, size, quantity, and line price, plus a cart total.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 29,
                  endLine: 43,
                },
                {
                  file: 'src/components/cart-row.tsx',
                  startLine: 8,
                  endLine: 19,
                },
              ],
            },
            {
              text: 'Plus and minus update that item’s quantity and the displayed total recalculates from the new quantities.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 14,
                  endLine: 14,
                },
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 37,
                  endLine: 37,
                },
                {
                  file: 'src/lib/cart.ts',
                  startLine: 9,
                  endLine: 19,
                },
              ],
            },
            {
              text: 'Pay sends the supplied card token and the current total in cents to /api/pay.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 16,
                  endLine: 18,
                },
                {
                  file: 'src/lib/payments.ts',
                  startLine: 6,
                  endLine: 12,
                },
              ],
            },
            {
              text: 'After a payment result is stored, the cart is replaced by an “Order placed” message that shows the returned pickup time.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 21,
                  endLine: 27,
                },
              ],
            },
            {
              text: 'Prices are shown as dollars with two decimal places, converted from cents.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/lib/cart.ts',
                  startLine: 13,
                  endLine: 15,
                },
              ],
            },
          ],
          states: [
            {
              name: 'Loading',
              status: 'missing',
              description:
                'Nothing indicates that payment is in progress. Pay stays available and the cart stays on screen until a result arrives.',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 16,
                  endLine: 19,
                },
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 42,
                  endLine: 42,
                },
              ],
            },
            {
              name: 'Empty',
              status: 'missing',
              description:
                'An empty item list still shows “Your order,” a $0.00 total, and Pay. There is no empty-cart message.',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 29,
                  endLine: 43,
                },
              ],
            },
            {
              name: 'Error',
              status: 'missing',
              description:
                'The pay call is not checked for a failed response or network failure, and there is no error message or retry.',
              evidence: [
                {
                  file: 'src/lib/payments.ts',
                  startLine: 6,
                  endLine: 12,
                },
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 16,
                  endLine: 18,
                },
              ],
            },
            {
              name: 'Success',
              status: 'implemented',
              description:
                'A stored payment result replaces the cart with “Order placed” and the pickup time.',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 21,
                  endLine: 27,
                },
              ],
            },
            {
              name: 'Disabled',
              status: 'missing',
              description:
                'Pay is never disabled, including while a charge is in flight or when the total is $0. Quantity can also be reduced with no minimum.',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 42,
                  endLine: 42,
                },
                {
                  file: 'src/components/cart-row.tsx',
                  startLine: 14,
                  endLine: 16,
                },
                {
                  file: 'src/lib/cart.ts',
                  startLine: 17,
                  endLine: 19,
                },
              ],
            },
          ],
          risks: [
            {
              text: 'The team still needs to decide whether lowering quantity to zero removes the line or leaves a $0 item that can be paid.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/lib/cart.ts',
                  startLine: 17,
                  endLine: 19,
                },
                {
                  file: 'src/components/cart-row.tsx',
                  startLine: 14,
                  endLine: 16,
                },
              ],
            },
            {
              text: 'This screen cannot change or review the card; it only receives a token. Whether payment method belongs on checkout is undecided in this code.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 6,
                  endLine: 9,
                },
              ],
            },
            {
              text: 'Success copy assumes pickup only. No delivery or other fulfillment choice is shown.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 24,
                  endLine: 25,
                },
              ],
            },
          ],
          uxConcerns: [
            {
              text: 'Quantity plus and minus are clickable text blocks, not buttons, so keyboard and screen-reader users may not be able to change quantity.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/components/cart-row.tsx',
                  startLine: 13,
                  endLine: 17,
                },
              ],
            },
            {
              text: 'The success screen omits the order number and the items purchased, even though an order id is part of the payment result.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 21,
                  endLine: 27,
                },
                {
                  file: 'src/lib/payments.ts',
                  startLine: 1,
                  endLine: 4,
                },
              ],
            },
          ],
          missingStates: [
            {
              text: 'There is no empty-cart state; customers with no items still see a total and a pay control.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 29,
                  endLine: 43,
                },
              ],
            },
            {
              text: 'Pay and the quantity controls are never disabled, including for a zero total or while payment is underway.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 42,
                  endLine: 42,
                },
                {
                  file: 'src/lib/cart.ts',
                  startLine: 17,
                  endLine: 19,
                },
              ],
            },
          ],
          openQuestions: [
            {
              text: 'The screen, route, or parent that opens checkout and supplies the cart and card token is not in the provided files.',
              confidence: 'unclear',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 6,
                  endLine: 11,
                },
              ],
            },
            {
              text: 'The /api/pay success and failure contract is not in the provided files, so a failed charge cannot be distinguished from a real order here.',
              confidence: 'unclear',
              evidence: [
                {
                  file: 'src/lib/payments.ts',
                  startLine: 6,
                  endLine: 12,
                },
              ],
            },
            {
              text: 'Whether the card token is collected, validated, or authorized before this screen is not shown.',
              confidence: 'unclear',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 6,
                  endLine: 9,
                },
              ],
            },
          ],
          technicalNotes: [
            {
              text: 'chargeCard always reads the response body as JSON and does not check whether the request succeeded.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/lib/payments.ts',
                  startLine: 6,
                  endLine: 12,
                },
              ],
            },
            {
              text: 'Any stored result is treated as a placed order. A truthy error body would still show “Order placed,” with a blank pickup time if that field is missing.',
              confidence: 'likely',
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 16,
                  endLine: 26,
                },
              ],
            },
            {
              text: 'updateQuantity writes whatever number it is given, including zero and negative, and the total uses that number.',
              confidence: 'confirmed',
              evidence: [
                {
                  file: 'src/lib/cart.ts',
                  startLine: 9,
                  endLine: 19,
                },
              ],
            },
          ],
          nextSteps: [
            {
              title: 'Stop failed and repeated payments from looking successful',
              detail:
                'Customers can be charged more than once or see Order placed when payment did not succeed.',
              userImpact: 'high',
              effort: 'medium',
              required: false,
              evidence: [
                {
                  file: 'src/lib/payments.ts',
                  startLine: 6,
                  endLine: 12,
                },
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 16,
                  endLine: 27,
                },
              ],
            },
            {
              title: 'Block pay on an empty or invalid cart',
              detail:
                'A zero or negative total can still be submitted, which will confuse customers and payment records.',
              userImpact: 'high',
              effort: 'low',
              required: false,
              evidence: [
                {
                  file: 'src/lib/cart.ts',
                  startLine: 17,
                  endLine: 19,
                },
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 41,
                  endLine: 42,
                },
              ],
            },
            {
              title: 'Show a receipt after payment',
              detail:
                'Customers only see a pickup time, not the order number or what they bought, so they cannot confirm the purchase.',
              userImpact: 'medium',
              effort: 'low',
              required: false,
              evidence: [
                {
                  file: 'src/screens/checkout-screen.tsx',
                  startLine: 21,
                  endLine: 27,
                },
                {
                  file: 'src/lib/payments.ts',
                  startLine: 1,
                  endLine: 4,
                },
              ],
            },
          ],
          perspectives: {
            designer: {
              designSystem: [
                {
                  text: 'These files define no colors, type scale, or spacing tokens—only the class names cart-row and quantity—so visual consistency cannot be judged from this code.',
                  confidence: 'confirmed',
                  evidence: [
                    {
                      file: 'src/components/cart-row.tsx',
                      startLine: 9,
                      endLine: 17,
                    },
                  ],
                },
              ],
            },
            pm: {
              mvpMustFix: [
                {
                  text: 'Refuse checkout when the cart is empty or any quantity is not a positive number, so a $0 or nonsense order cannot be paid.',
                  confidence: 'confirmed',
                  evidence: [
                    {
                      file: 'src/lib/cart.ts',
                      startLine: 9,
                      endLine: 19,
                    },
                    {
                      file: 'src/screens/checkout-screen.tsx',
                      startLine: 41,
                      endLine: 42,
                    },
                  ],
                },
                {
                  text: 'After a successful charge, show the order id and purchased items so the customer and support can confirm what was bought.',
                  confidence: 'confirmed',
                  evidence: [
                    {
                      file: 'src/screens/checkout-screen.tsx',
                      startLine: 21,
                      endLine: 27,
                    },
                    {
                      file: 'src/lib/payments.ts',
                      startLine: 1,
                      endLine: 4,
                    },
                  ],
                },
              ],
            },
            stakeholder: {
              launchSummary:
                'Checkout can review a cart, change quantities, and send a card charge, then show a pickup time. It is not ready to launch because a failed or repeated payment can still look like a completed order.',
              launchGoal: 'Let a customer pay for a prepared order and know when to pick it up.',
              launchBlockers: [
                {
                  text: 'A failed payment is not surfaced, and Pay can be tapped again while a charge is already in flight, so customers may be charged incorrectly or told an order was placed when it was not.',
                  confidence: 'confirmed',
                  evidence: [
                    {
                      file: 'src/lib/payments.ts',
                      startLine: 6,
                      endLine: 12,
                    },
                    {
                      file: 'src/screens/checkout-screen.tsx',
                      startLine: 16,
                      endLine: 27,
                    },
                  ],
                },
              ],
            },
          },
        },
        meta: {
          selectionLabel: 'checkout',
          includedFiles: 4,
          excludedFiles: 0,
          truncatedFiles: 0,
          maskedSecrets: 0,
          model: 'grok-4.7',
          costUsd: 0.046254,
          changedDuringScan: false,
        },
      },
    ],
    chat: [],
  },
}
