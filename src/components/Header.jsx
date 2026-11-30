import { useState } from 'react'
import { MapPin, Package, ReceiptText, Search, ShoppingCart, Wrench } from 'lucide-react'

export default function Header({ query, onSearch, page, onNavigate, cartCount, onCart }) {
  const [value, setValue] = useState(query)

  const submit = (event) => {
    event.preventDefault()
    onSearch(value.trim())
    onNavigate('home')
  }

  return (
    <header className="site-header">
      <div className="announcement">
        <span><Wrench size={13} /> Sparepart bus &amp; truk original, harga bersahabat</span>
        <span className="announcement-right"><Package size={13} /> Gratis ongkir Jabodetabek min. Rp500.000</span>
      </div>

      <div className="header-main container">
        <button className="brand" onClick={() => onNavigate('home')} aria-label="Beranda Pangkalan Teknik">
          <span className="brand-mark"><Wrench size={22} strokeWidth={2.2} /></span>
          <span className="brand-text">
            <strong>Pangkalan Teknik</strong>
            <small>Sparepart Bus &amp; Truk</small>
          </span>
        </button>

        <form className="search-box" onSubmit={submit}>
          <input
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Cari handle, spion, seatbelt, kursi bus..."
            aria-label="Cari produk"
          />
          <button type="submit" aria-label="Cari">
            <Search size={20} />
          </button>
        </form>

        <nav className="header-actions" aria-label="Navigasi utama">
          <button className={`header-link ${page === 'orders' ? 'active' : ''}`} onClick={() => onNavigate('orders')}>
            <ReceiptText size={22} strokeWidth={1.8} />
            <span>Pesanan</span>
          </button>
          <button className={`header-link ${page === 'track' ? 'active' : ''}`} onClick={() => onNavigate('track')}>
            <MapPin size={22} strokeWidth={1.8} />
            <span>Lacak Paket</span>
          </button>
          <button className="cart-button" onClick={onCart} aria-label="Buka keranjang">
            <ShoppingCart size={24} strokeWidth={1.8} />
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </button>
        </nav>
      </div>
    </header>
  )
}
