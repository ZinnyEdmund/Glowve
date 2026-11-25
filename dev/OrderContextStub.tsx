import type { Order } from '../src/types'

const now = Date.now()
const day = 86400000

function makeOrder(i: number, paymentStatus: Order['paymentStatus'], status: Order['status']): Order {
  return {
    id: `order-${i}`,
    orderNumber: `ORD-${i}`,
    userId: `user-${i % 3}`,
    items: [
      { id: `item-${i}-a`, productId: 1, title: 'Rose Serum', thumbnail: '', price: 12000, quantity: i + 1 },
      { id: `item-${i}-b`, productId: 2, title: 'Glow Cream', thumbnail: '', price: 8000, quantity: 1 },
    ],
    shippingAddress: {
      fullName: 'Test', email: 't@example.com', phone: '000', address: 'St',
      city: 'Lagos', state: 'Lagos', zipCode: '100', country: 'NG',
    },
    paymentMethod: 'paystack',
    subtotal: 20000,
    shipping: 1000,
    tax: 500,
    total: 21500 + i * 1000,
    status,
    paymentStatus,
    createdAt: new Date(now - i * day).toISOString(),
    updatedAt: new Date(now - i * day).toISOString(),
  }
}

const orders: Order[] = [
  makeOrder(0, 'paid', 'delivered'),
  makeOrder(1, 'paid', 'shipped'),
  makeOrder(2, 'pending', 'pending'),
  makeOrder(3, 'paid', 'processing'),
]

const mode = new URLSearchParams(location.search).get('mode')

const selected: Order[] =
  mode === 'empty' ? [] :
  mode === 'single' ? [makeOrder(0, 'paid', 'delivered')] :
  mode === 'unpaid' ? [makeOrder(0, 'pending', 'pending')] :
  orders

export function useOrders() {
  return { orders: selected, loading: false, refetch: async () => {} }
}

export function OrderProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
