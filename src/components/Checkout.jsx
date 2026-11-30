import { useState } from 'react'
import { ArrowLeft, CreditCard, Info, MapPin, PackageCheck, Truck } from 'lucide-react'
import { formatPrice } from '../utils/format.js'
import { productImage } from '../data/products.js'

const couriers = [
  { name: 'JNE Regular', price: 15000, eta: '2-3 hari' },
  { name: 'J&T Express', price: 12000, eta: '2-4 hari' },
  { name: 'SiCepat BEST', price: 18000, eta: '1-2 hari' },
]

const payments = ['Transfer Bank BCA', 'QRIS', 'Bayar di Tempat (COD)']

export default function Checkout({ cart, subtotal, onBack, onPlaceOrder }) {
  const [form, setForm] = useState({ name: '', phone: '', address: '', city: 'Jakarta Pusat', note: '' })
  const [courier, setCourier] = useState(couriers[0].name)
  const [payment, setPayment] = useState(payments[0])
  const [error, setError] = useState('')

  const shipping = couriers.find((item) => item.name === courier)?.price || 0

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }))

  const submit = (event) => {
    event.preventDefault()
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      setError('Lengkapi nama, nomor HP, dan alamat terlebih dahulu.')
      return
    }
    if (form.phone.replace(/\D/g, '').length < 9) {
      setError('Nomor HP tidak valid.')
      return
    }
    setError('')
    onPlaceOrder({ ...form, courier, payment, shipping, total: subtotal + shipping })
  }

  return (
    <main className="container page checkout-page">
      <button className="back-link" onClick={onBack}><ArrowLeft size={15} /> Kembali ke belanja</button>
      <h1 className="page-title">Checkout</h1>

      <form className="checkout-grid" onSubmit={submit}>
        <div className="checkout-left">
          <section className="panel">
            <h2 className="panel-title"><MapPin size={17} /> Alamat Pengiriman</h2>
            <div className="form-grid">
              <label>
                Nama Penerima
                <input value={form.name} onChange={update('name')} placeholder="Nama lengkap" />
              </label>
              <label>
                Nomor HP
                <input value={form.phone} onChange={update('phone')} placeholder="08xxxxxxxxxx" inputMode="tel" />
              </label>
              <label className="full">
                Alamat Lengkap
                <textarea value={form.address} onChange={update('address')} placeholder="Jalan, nomor rumah, RT/RW, kecamatan" rows="3" />
              </label>
              <label>
                Kota / Kabupaten
                <input value={form.city} onChange={update('city')} />
              </label>
              <label>
                Catatan (opsional)
                <input value={form.note} onChange={update('note')} placeholder="Contoh: kirim siang hari" />
              </label>
            </div>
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
            <button className="btn-primary full" type="submit" disabled={cart.length === 0}>
              <PackageCheck size={15} /> Buat Pesanan
            </button>
            <p className="demo-note"><Info size={14} /> Demo: pesanan disimpan di browser ini, tidak ada pembayaran asli.</p>
          </section>
        </aside>
      </form>
    </main>
  )
}
