import { useState } from 'react'
import { MapPin, ReceiptText, Search, ShoppingCart, UserRound, Wrench } from 'lucide-react'

export default function Header({
  query,
  onSearch,
  page,
  onNavigate,
  cartCount,
  onCart,
  user,
  profile,
  onAccount,
  onEditLocation,
}) {
  const [value, setValue] = useState(query)

  const submit = (event) => {
    event.preventDefault()
    onSearch(value.trim())
    onNavigate('home')
  }

  const accountLabel = profile?.full_name?.trim().split(' ')[0] || (user ? 'Akun' : 'Masuk')
  const city = profile?.city?.trim() || 'Lokasi belum diatur'

  return (
    <header className="site-header">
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
          <button className="header-link account-link" onClick={onAccount} aria-label={user ? 'Lihat akun dan alamat' : 'Masuk atau daftar'}>
            <UserRound size={22} strokeWidth={1.8} />
            <span>{accountLabel}</span>
          </button>
          <button className={`header-link ${page === 'orders' ? 'active' : ''}`} onClick={() => onNavigate('orders')}>
            <ReceiptText size={22} strokeWidth={1.8} />
            <span>Pesanan</span>
          </button>
          <button className={`header-link track-link ${page === 'track' ? 'active' : ''}`} onClick={() => onNavigate('track')}>
            <MapPin size={22} strokeWidth={1.8} />
            <span>Lacak Paket</span>
          </button>
          <button className="cart-button" onClick={onCart} aria-label="Buka keranjang">
            <ShoppingCart size={24} strokeWidth={1.8} />
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </button>
        </nav>
      </div>

      <div className="location-bar">
        <div className="container location-inner">
          <MapPin size={14} />
          <span>Dikirim ke: <strong title={city}>{city}</strong></span>
          <button onClick={onEditLocation}>{user ? (profile?.city ? 'Ubah' : 'Atur Lokasi') : 'Masuk / Daftar'}</button>
        </div>
      </div>
    </header>
  )
}
