import { formatPrice } from '../utils/format.js'
import { productArt } from '../data/products.js'

export default function ProductCard({ product, onDetail, onAdd }) {
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : null

  return (
    <article className="product-card" onClick={() => onDetail(product)}>
      <div className="product-image-wrap">
        <img src={productArt(product)} alt={product.name} loading="lazy" />
        {product.badge && <span className="product-badge">{product.badge}</span>}
        {discount && (
          <span className="discount-badge">
            <strong>{discount}%</strong>
            <small>OFF</small>
          </span>
        )}
      </div>
      <div className="product-info">
        <h3>{product.name}</h3>
        <div className="product-price">
          <strong>{formatPrice(product.price)}</strong>
          {product.oldPrice && <span>{formatPrice(product.oldPrice)}</span>}
        </div>
        <div className="product-meta">
          <span className="rating">⭐ {product.rating}</span>
          <span>•</span>
          <span>{product.sold} terjual</span>
        </div>
        <div className="product-location">📍 {product.location}</div>
      </div>
      <button
        className="add-button"
        onClick={(event) => {
          event.stopPropagation()
          onAdd(product)
        }}
        aria-label={`Tambah ${product.name} ke keranjang`}
      >
        +
      </button>
    </article>
  )
}
