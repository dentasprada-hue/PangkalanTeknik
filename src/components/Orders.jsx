import { useEffect, useState } from 'react'
import { ChevronDown, ChevronUp, LogIn, MapPin, PackageOpen, Wrench } from 'lucide-react'
import { formatDate, formatPrice } from '../utils/format.js'
import { getStage, STAGE_MS, stages } from '../services/trackingApi.js'
import { productImage } from '../data/products.js'
import OrderTracking from './OrderTracking.jsx'

export default function Orders({ orders, loading, user, onAdvance, onShop, onLogin }) {
  const [openId, setOpenId] = useState(null)
  const [, setTick] = useState(0)

  useEffect(() => {
    setOpenId(null)
  }, [user?.id])

  // Status simulasi dihitung dari waktu pesanan, jadi tampilan perlu di-refresh berkala.
  useEffect(() => {
    if (!orders.length) return undefined
    const timer = setInterval(() => setTick((value) => value + 1), STAGE_MS)
    return () => clearInterval(timer)
  }, [orders.length])

  if (!user) {
    return (
      <main className="container page">
        <div className="empty-state big">
          <LogIn className="empty-icon" size={48} strokeWidth={1.5} />
          <h2>Masuk untuk melihat pesanan</h2>
          <p>Pesanan kamu tersimpan di akun masing-masing dan tidak tercampur dengan akun lain.</p>
          <button className="btn-primary" onClick={onLogin}>Masuk / Daftar</button>
        </div>
      </main>
    )
  }

  if (loading) {
    return (
      <main className="container page">
        <div className="empty-state big">
          <PackageOpen className="empty-icon" size={48} strokeWidth={1.5} />
          <h2>Memuat pesanan...</h2>
        </div>
      </main>
    )
  }

  if (orders.length === 0) {
    return (
      <main className="container page">
        <div className="empty-state big">
          <PackageOpen className="empty-icon" size={48} strokeWidth={1.5} />
          <h2>Belum ada pesanan</h2>
          <p>Pesanan yang kamu buat akan muncul di halaman ini.</p>
          <button className="btn-primary" onClick={onShop}>Mulai Belanja</button>
        </div>
      </main>
    )
  }

  return (
    <main className="container page orders-page">
      <h1 className="page-title">Pesanan Saya</h1>
      <p className="page-subtitle">Pantau status dan lacak paket langsung dari pesananmu.</p>

      <div className="order-list">
        {orders.map((order) => {
          const stage = getStage(order)
          const isOpen = openId === order.id
          return (
            <article className="order-card" key={order.id}>
              <div className="order-card-head">
                <div>
                  <span className="shop-name"><Wrench size={14} /> Pangkalan Teknik</span>
                  <span className="order-id">ID Pesanan: {order.id}</span>
                </div>
                <span className={`status-badge status-${stage}`}>{stages[stage].label}</span>
              </div>
              <div className="order-card-body">
                {order.items.map((item) => (
                  <div className="order-product" key={item.id}>
                    <img src={productImage(item)} alt="" />
                    <div>
                      <h4>{item.name}</h4>
                      <span>{item.qty} barang × {formatPrice(item.price)}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="order-card-foot">
                <div className="order-info">
                  <span>Dibuat: {formatDate(order.createdAt)}</span>
                  <span>Resi: <strong>{order.resi}</strong> · {order.courier}</span>
                  <span>Kirim ke: <strong>{order.customer.city || '-'}</strong></span>
                  <span>Total: <strong className="price">{formatPrice(order.total)}</strong></span>
                </div>
                <div className="order-actions">
                  <button
                    className="btn-primary"
                    aria-expanded={isOpen}
                    aria-controls={`order-track-${order.id}`}
                    onClick={() => setOpenId(isOpen ? null : order.id)}
                  >
                    <MapPin size={15} />
                    {isOpen ? 'Tutup Lacak' : 'Lacak Paket'}
                    {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                </div>
              </div>
              {isOpen && (
                <div className="order-track-wrap" id={`order-track-${order.id}`}>
                  <OrderTracking order={order} onAdvance={onAdvance} />
                </div>
              )}
            </article>
          )
        })}
      </div>
    </main>
  )
}
