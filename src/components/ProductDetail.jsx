import { useState } from 'react'
import { CreditCard, MapPin, Minus, Plus, ShoppingCart, Star, X } from 'lucide-react'
import { formatPrice } from '../utils/format.js'
import { productImage } from '../data/products.js'

export default function ProductDetail({ product, profile, onClose, onAdd, onBuyNow }) {
  const [qty, setQty] = useState(1)
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : null

  return (
    <div className="overlay" onClick={onClose}>
      <div className="detail-modal" onClick={(event) => event.stopPropagation()}>
        <button className="icon-button detail-close" onClick={onClose} aria-label="Tutup"><X size={18} /></button>
        <div className="detail-grid">
          <div className="detail-image">
            <img src={productImage(product)} alt={product.name} />
            {discount && <span className="detail-discount">Hemat {discount}%</span>}
          </div>
          <div className="detail-body">
            <div className="detail-category">{product.category}</div>
            <h2>{product.name}</h2>
            <div className="detail-meta">
              <span className="rating"><Star size={13} fill="currentColor" /> {product.rating} rating</span>
              <span>•</span>
              <span>{product.sold} terjual</span>
              <span>•</span>
              <span>Stok {product.stock}</span>
            </div>
            <div className="detail-price">{formatPrice(product.price)}</div>
            {product.oldPrice && <div className="detail-old-price">{formatPrice(product.oldPrice)}</div>}

            <div className="detail-shipping">
              <MapPin size={13} />
              <span>Dikirim dari <strong>{product.location}</strong> ke <strong>{profile?.city || 'lokasi kamu'}</strong></span>
            </div>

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
                <button onClick={() => setQty((n) => Math.max(1, n - 1))} aria-label="Kurangi"><Minus size={14} /></button>
                <span>{qty}</span>
                <button onClick={() => setQty((n) => Math.min(product.stock, n + 1))} aria-label="Tambah"><Plus size={14} /></button>
              </div>
            </div>

            <div className="detail-actions">
              <button className="btn-outline" onClick={() => { onAdd(product, qty); onClose() }}>
                <ShoppingCart size={15} /> Keranjang
              </button>
              <button className="btn-primary" onClick={() => { onBuyNow(product, qty); onClose() }}>
                <CreditCard size={15} /> Beli Sekarang
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
