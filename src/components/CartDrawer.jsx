import { CreditCard, Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react'
import { formatPrice } from '../utils/format.js'
import { productImage } from '../data/products.js'

export default function CartDrawer({ cart, subtotal, onClose, onChangeQty, onCheckout }) {
  return (
    <div className="overlay" onClick={onClose}>
      <aside className="cart-drawer" onClick={(event) => event.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h2>Keranjang</h2>
            <span>{cart.reduce((sum, item) => sum + item.qty, 0)} barang</span>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Tutup keranjang"><X size={18} /></button>
        </div>

        {cart.length === 0 ? (
          <div className="drawer-empty">
            <ShoppingCart className="empty-icon" size={56} strokeWidth={1.5} />
            <h3>Keranjang masih kosong</h3>
            <p>Yuk pilih sparepart yang kamu butuhkan.</p>
            <button className="btn-primary" onClick={onClose}>Mulai Belanja</button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cart.map((item) => (
                <div className="cart-item" key={item.id}>
                  <img src={productImage(item)} alt={item.name} />
                  <div className="cart-item-info">
                    <h4>{item.name}</h4>
                    <strong>{formatPrice(item.price)}</strong>
                    <div className="qty-control small">
                      <button onClick={() => onChangeQty(item.id, -1)} aria-label="Kurangi"><Minus size={13} /></button>
                      <span>{item.qty}</span>
                      <button onClick={() => onChangeQty(item.id, 1)} aria-label="Tambah"><Plus size={13} /></button>
                    </div>
                  </div>
                  <button
                    className="remove-item"
                    onClick={() => onChangeQty(item.id, -item.qty)}
                    aria-label="Hapus item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
            <div className="drawer-footer">
              <div className="subtotal-row">
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              <small>Ongkir dihitung saat checkout</small>
              <button className="btn-primary full" onClick={onCheckout}>
                <CreditCard size={15} /> Checkout ({cart.length} produk)
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
