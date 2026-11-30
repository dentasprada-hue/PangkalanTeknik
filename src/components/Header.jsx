import { useState } from 'react'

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
        <span>🔧 Sparepart bus & truk original, harga bersahabat</span>
        <span className="announcement-right">📦 Gratis ongkir Jabodetabek min. Rp500.000</span>
      </div>

      <div className="header-main container">
        <button className="brand" onClick={() => onNavigate('home')} aria-label="Beranda Pangkalan Teknik">
          <span className="brand-mark">🔧</span>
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
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
          </button>
        </form>

        <nav className="header-actions" aria-label="Navigasi utama">
          <button className={`header-link ${page === 'orders' ? 'active' : ''}`} onClick={() => onNavigate('orders')}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" />
              <path d="M9 8h6M9 12h6" />
            </svg>
            <span>Pesanan</span>
          </button>
          <button className={`header-link ${page === 'track' ? 'active' : ''}`} onClick={() => onNavigate('track')}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            <span>Lacak Paket</span>
          </button>
          <button className="cart-button" onClick={onCart} aria-label="Buka keranjang">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M3 4h2l2.4 11h9.8L20 7H6.5" />
              <circle cx="10" cy="20" r="1.4" />
              <circle cx="17" cy="20" r="1.4" />
            </svg>
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </button>
        </nav>
      </div>
    </header>
  )
}
