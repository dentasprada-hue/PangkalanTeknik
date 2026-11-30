const items = [
  { id: 'home', label: 'Beranda', icon: '🏠' },
  { id: 'cart', label: 'Keranjang', icon: '🛒' },
  { id: 'orders', label: 'Pesanan', icon: '📋' },
  { id: 'track', label: 'Lacak', icon: '📍' },
]

export default function BottomNav({ page, onNavigate, onCart, cartCount }) {
  return (
    <nav className="bottom-nav" aria-label="Navigasi bawah">
      {items.map((item) => (
        <button
          key={item.id}
          className={page === item.id ? 'active' : ''}
          onClick={() => (item.id === 'cart' ? onCart() : onNavigate(item.id))}
        >
          <span className="bottom-icon">
            {item.icon}
            {item.id === 'cart' && cartCount > 0 && <i>{cartCount}</i>}
          </span>
          <small>{item.label}</small>
        </button>
      ))}
    </nav>
  )
}
