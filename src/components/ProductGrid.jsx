import { Search } from 'lucide-react'
import ProductCard from './ProductCard.jsx'

export default function ProductGrid({ products, sort, onSort, total, onDetail, onAdd, query }) {
  return (
    <section className="products-section container">
      <div className="section-heading">
        <div>
          <h2>Produk Pilihan</h2>
          <span>{total} sparepart tersedia</span>
        </div>
        <label className="sort-control">
          Urutkan:
          <select value={sort} onChange={(event) => onSort(event.target.value)}>
            <option value="terlaris">Terlaris</option>
            <option value="termurah">Harga Terendah</option>
            <option value="termahal">Harga Tertinggi</option>
            <option value="rating">Rating Tertinggi</option>
          </select>
        </label>
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <Search className="empty-icon" size={44} strokeWidth={1.6} />
          <h3>Produk tidak ditemukan</h3>
          <p>Coba kata kunci lain, misalnya “spion” atau “seatbelt”.</p>
          {query && <span className="empty-query">Pencarian: “{query}”</span>}
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onDetail={onDetail} onAdd={onAdd} />
          ))}
        </div>
      )}
    </section>
  )
}
