import { formatDate, formatPrice } from '../utils/format.js'
import { getStage, stages } from '../services/trackingApi.js'
import { productArt } from '../data/products.js'

export default function Orders({ orders, onTrack, onShop }) {
  if (orders.length === 0) {
    return (
      <main className="container page">
        <div className="empty-state big">
          <span className="empty-icon">📦</span>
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
      <p className="page-subtitle">Pantau status dan lacak paket dari sini.</p>

      <div className="order-list">
        {orders.map((order) => {
          const stage = getStage(order)
          return (
            <article className="order-card" key={order.id}>
              <div className="order-card-head">
                <div>
                  <span className="shop-name">🔧 Pangkalan Teknik</span>
                  <span className="order-id">ID Pesanan: {order.id}</span>
                </div>
                <span className={`status-badge status-${stage}`}>{stages[stage].label}</span>
              </div>
              <div className="order-card-body">
                {order.items.map((item) => (
                  <div className="order-product" key={item.id}>
                    <img src={productArt(item)} alt="" />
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
                  <span>Total: <strong className="price">{formatPrice(order.total)}</strong></span>
                </div>
                <button className="btn-primary" onClick={() => onTrack(order.resi)}>Lacak Paket</button>
              </div>
            </article>
          )
        })}
      </div>
    </main>
  )
}
