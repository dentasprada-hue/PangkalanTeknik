import { useState } from 'react'
import { ArrowLeft, CreditCard, Info, MapPin, PackageCheck, Truck } from 'lucide-react'
import { formatPrice } from '../utils/format.js'
import { productImage } from '../data/products.js'
import { fullAddress, isProfileComplete } from '../utils/profile.js'

const couriers = [
  { name: 'JNE Regular', price: 15000, eta: '2-3 hari' },
  { name: 'J&T Express', price: 12000, eta: '2-4 hari' },
  { name: 'SiCepat BEST', price: 18000, eta: '1-2 hari' },
]

const payments = ['Transfer Bank BCA', 'QRIS', 'Bayar di Tempat (COD)']

export default function Checkout({ cart, subtotal, profile, onBack, onEditProfile, onPlaceOrder, submitting }) {
  const [courier, setCourier] = useState(couriers[0].name)
  const [payment, setPayment] = useState(payments[0])
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  const complete = isProfileComplete(profile)
  const shipping = couriers.find((item) => item.name === courier)?.price || 0

  const submit = (event) => {
    event.preventDefault()
    if (!complete) {
      setError('Lengkapi profil dan alamat dulu sebelum checkout.')
      return
    }
    setError('')
    onPlaceOrder({ courier, payment, shipping, note })
  }

  return (
    <main className="container page checkout-page">
      <button className="back-link" onClick={onBack}><ArrowLeft size={15} /> Kembali ke belanja</button>
      <h1 className="page-title">Checkout</h1>

      {!complete && (
        <div className="alert-card">
          <MapPin size={18} />
          <div>
            <p><strong>Alamat pengiriman belum lengkap.</strong> Isi nama lengkap, nomor HP, alamat sekitar, detail alamat, dan kota dulu sebelum bisa membeli.</p>
            <button className="btn-outline" type="button" onClick={onEditProfile}>Lengkapi Profil Sekarang</button>
          </div>
        </div>
      )}

      <form className="checkout-grid" onSubmit={submit}>
        <div className="checkout-left">
          <section className="panel">
            <h2 className="panel-title"><MapPin size={17} /> Alamat Pengiriman</h2>
            <div className="address-card">
              <div className="address-card-head">
                <span className="address-label">{profile?.label || 'Rumah'}</span>
                <strong>{profile?.full_name || 'Nama belum diisi'}</strong>
              </div>
              <p>{profile?.phone || 'Nomor HP belum diisi'}</p>
              <p>
                {fullAddress(profile) || 'Alamat belum diisi'}
                {profile?.city ? `, ${profile.city}` : ''}
                {profile?.province ? `, ${profile.province}` : ''}
                {profile?.postal_code ? ` ${profile.postal_code}` : ''}
              </p>
              <button className="btn-outline" type="button" onClick={onEditProfile}>
                <MapPin size={14} /> {complete ? 'Ubah Alamat' : 'Isi Alamat'}
              </button>
            </div>
            <label className="checkout-note">
              Catatan untuk penjual (opsional)
              <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Contoh: kirim siang hari" />
            </label>
          </section>

          <section className="panel">
            <h2 className="panel-title"><Truck size={17} /> Pilih Pengiriman</h2>
            <div className="option-list">
              {couriers.map((item) => (
                <label className={`option-item ${courier === item.name ? 'selected' : ''}`} key={item.name}>
                  <input type="radio" name="courier" checked={courier === item.name} onChange={() => setCourier(item.name)} />
                  <span className="option-name">{item.name}<small>Estimasi {item.eta}</small></span>
                  <strong>{formatPrice(item.price)}</strong>
                </label>
              ))}
            </div>
          </section>

          <section className="panel">
            <h2 className="panel-title"><CreditCard size={17} /> Metode Pembayaran</h2>
            <div className="option-list">
              {payments.map((item) => (
                <label className={`option-item ${payment === item ? 'selected' : ''}`} key={item}>
                  <input type="radio" name="payment" checked={payment === item} onChange={() => setPayment(item)} />
                  <span className="option-name">{item}</span>
                </label>
              ))}
            </div>
          </section>
        </div>

        <aside className="checkout-right">
          <section className="panel summary-panel">
            <h2 className="panel-title">Ringkasan Belanja</h2>
            <div className="summary-items">
              {cart.map((item) => (
                <div className="summary-item" key={item.id}>
                  <img src={productImage(item)} alt="" />
                  <span>{item.name}<small>{item.qty} × {formatPrice(item.price)}</small></span>
                </div>
              ))}
            </div>
            <div className="summary-line"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            <div className="summary-line"><span>Ongkos kirim</span><span>{formatPrice(shipping)}</span></div>
            <div className="summary-total"><span>Total Tagihan</span><strong>{formatPrice(subtotal + shipping)}</strong></div>
            {error && <p className="form-error">{error}</p>}
            <button className="btn-primary full" type="submit" disabled={!complete || submitting || cart.length === 0}>
              <PackageCheck size={15} /> {submitting ? 'Menyimpan pesanan...' : 'Buat Pesanan'}
            </button>
            <p className="demo-note"><Info size={14} /> Pesanan tersimpan di akunmu, tidak ada pembayaran asli.</p>
          </section>
        </aside>
      </form>
    </main>
  )
}
