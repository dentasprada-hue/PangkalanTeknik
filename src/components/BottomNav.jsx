import { ClipboardList, House, MapPin, ShoppingCart } from 'lucide-react'

const items = [
  { id: 'home', label: 'Beranda', Icon: House },
  { id: 'cart', label: 'Keranjang', Icon: ShoppingCart },
  { id: 'orders', label: 'Pesanan', Icon: ClipboardList },
  { id: 'track', label: 'Lacak', Icon: MapPin },
]

export default function BottomNav({ page, onNavigate, onCart, cartCount }) {
  return (
    <nav className="bottom-nav" aria-label="Navigasi bawah">
      {items.map((item) => {
        const Icon = item.Icon
        return (
          <button
            key={item.id}
            className={page === item.id ? 'active' : ''}
            onClick={() => (item.id === 'cart' ? onCart() : onNavigate(item.id))}
          >
            <span className="bottom-icon">
              <Icon size={21} strokeWidth={1.8} />
              {item.id === 'cart' && cartCount > 0 && <i>{cartCount}</i>}
            </span>
            <small>{item.label}</small>
          </button>
        )
      })}
    </nav>
  )
}
