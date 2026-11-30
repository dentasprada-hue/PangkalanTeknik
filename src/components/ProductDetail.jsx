import { useState } from 'react'
import { formatPrice } from '../utils/format.js'
import { productArt } from '../data/products.js'

export default function ProductDetail({ product, onClose, onAdd, onBuyNow }) {
  const [qty, setQty] = useState(1)
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : null

  return (
    <div className="overlay" onClick={onClose}>
      <div className="detail-modal" onClick={(event) => event.stopPropagation()}>
        <button className="icon-button detail-close" onClick={onClose} aria-label="Tutup">✕</button>
        <div className="detail-grid">
          <div className="detail-image">
            <img src={productArt(product, product.name)} alt={product.name} />
            {discount && <span className="detail-discount">Hemat {discount}%</span>}
          </div>
          <div className="detail-body">
            <div className="detail-category">{product.category}</div>
            <h2>{product.name}</h2>
            <div className="detail-meta">
              <span>⭐ {product.rating} rating</span>
              <span>•</span>
              <span>{product.sold} terjual</span>
              <span>•</span>
              <span>Stok {product.stock}</span>
            </div>
            <div className="detail-price">{formatPrice(product.price)}</div>
            {product.oldPrice && <div className="detail-old-price">{formatPrice(product.oldPrice)}</div>}

            <div className="detail-section">
              <h4>Deskripsi</h4>
              <p>{product.description}</p>
            </div>
            <div className="detail-section">
              <h4>Spesifikasi</h4>
              <ul className="spec-list">
                {product.specs.map((spec) => <li key={spec}>{spec}</li>)}
              </ul>
            </div>
            <div className="detail-section">
              <h4>Jumlah</h4>
              <div className="qty-control">
                <button onClick={() => setQty((n) => Math.max(1, n - 1))} aria-label="Kurangi">−</button>
                <span>{qty}</span>
                <button onClick={() => setQty((n) => Math.min(product.stock, n + 1))} aria-label="Tambah">+</button>
              </div>
            </div>

            <div className="detail-actions">
              <button className="btn-outline" onClick={() => { onAdd(product, qty); onClose() }}>
                + Keranjang
              </button>
              <button className="btn-primary" onClick={() => { onBuyNow(product, qty); onClose() }}>
                Beli Sekarang
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
