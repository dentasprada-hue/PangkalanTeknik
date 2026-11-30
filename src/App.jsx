import { useEffect, useMemo, useRef, useState } from 'react'
import { BadgeCheck, CircleCheck, MapPin, ShoppingCart, Truck, Wallet } from 'lucide-react'
import Banner from './components/Banner.jsx'
import BottomNav from './components/BottomNav.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import CategoryBar from './components/CategoryBar.jsx'
import Checkout from './components/Checkout.jsx'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import Orders from './components/Orders.jsx'
import ProductDetail from './components/ProductDetail.jsx'
import ProductGrid from './components/ProductGrid.jsx'
import Tracking from './components/Tracking.jsx'
import { categories, products } from './data/products.js'
import { makeOrderId, makeResi } from './utils/format.js'

const CART_KEY = 'pangkalan-teknik-cart'
const ORDER_KEY = 'pangkalan-teknik-orders'

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export default function App() {
  const [page, setPage] = useState('home')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Semua')
  const [sort, setSort] = useState('terlaris')
  const [cart, setCart] = useState(() => readStorage(CART_KEY, []))
  const [orders, setOrders] = useState(() => readStorage(ORDER_KEY, []))
  const [cartOpen, setCartOpen] = useState(false)
  const [detail, setDetail] = useState(null)
  const [trackResi, setTrackResi] = useState('')
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)

  useEffect(() => localStorage.setItem(CART_KEY, JSON.stringify(cart)), [cart])
  useEffect(() => localStorage.setItem(ORDER_KEY, JSON.stringify(orders)), [orders])
  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const filtered = useMemo(() => {
    const keyword = query.toLowerCase()
    let list = products.filter((product) => {
      const matchCategory = category === 'Semua' || product.category === category
      const matchKeyword = !keyword || product.name.toLowerCase().includes(keyword)
      return matchCategory && matchKeyword
    })

    if (sort === 'termurah') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'termahal') list = [...list].sort((a, b) => b.price - a.price)
    if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating)
    if (sort === 'terlaris') list = [...list].sort((a, b) => b.sold - a.sold)
    return list
  }, [query, category, sort])

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0)

  const navigate = (next) => {
    setPage(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const showToast = (message) => {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2600)
  }

  const addToCart = (product, qty = 1) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id)
      if (existing) {
        return current.map((item) =>
          item.id === product.id ? { ...item, qty: Math.min(product.stock, item.qty + qty) } : item,
        )
      }
      return [
        ...current,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          qty,
          image: product.image,
        },
      ]
    })
    showToast(`${product.name} ditambahkan ke keranjang`)
  }

  const changeQty = (id, delta) => {
    setCart((current) =>
      current
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0),
    )
  }

  const buyNow = (product, qty) => {
    addToCart(product, qty)
    navigate('checkout')
  }

  const placeOrder = (customer) => {
    const order = {
      id: makeOrderId(),
      resi: makeResi(customer.courier),
      createdAt: new Date().toISOString(),
      courier: customer.courier,
      payment: customer.payment,
      shipping: customer.shipping,
      total: customer.total,
      customer,
      items: cart.map(({ id, name, price, qty, image }) => ({ id, name, price, qty, image })),
      stageOffset: 0,
    }
    setOrders((current) => [order, ...current])
    setCart([])
    setCartOpen(false)
    navigate('orders')
    showToast('Pesanan berhasil dibuat! Lacak paketmu di sini.')
  }

  const openTracking = (resi = '') => {
    setTrackResi(resi)
    navigate('track')
  }

  const advanceOrder = (id) => {
    const current = orders.find((order) => order.id === id)
    if (!current) return null
    const updated = { ...current, stageOffset: (current.stageOffset || 0) + 1 }
    setOrders((list) => list.map((order) => (order.id === id ? updated : order)))
    return updated
  }

  return (
    <div className="app-shell">
      <div className="sticky-top">
        <Header
          query={query}
          onSearch={setQuery}
          page={page}
          onNavigate={navigate}
          cartCount={cartCount}
          onCart={() => setCartOpen(true)}
        />
        {page === 'home' && <CategoryBar categories={categories} category={category} onChange={setCategory} />}
      </div>

      {page === 'home' && (
        <>
          <Banner onAction={() => document.getElementById('produk')?.scrollIntoView({ behavior: 'smooth' })} />
          <div className="container highlights">
            <div className="highlight-item"><BadgeCheck className="highlight-icon" size={26} /><div><strong>100% Original</strong><small>Sparepart ber garansi</small></div></div>
            <div className="highlight-item"><Truck className="highlight-icon" size={26} /><div><strong>Kirim Cepat</strong><small>Se-Jabodetabek &amp; luar kota</small></div></div>
            <div className="highlight-item"><Wallet className="highlight-icon" size={26} /><div><strong>Harga Bersahabat</strong><small>Khusus usaha &amp; armada</small></div></div>
            <div className="highlight-item"><MapPin className="highlight-icon" size={26} /><div><strong>Lacak Paket</strong><small>Pantau pesanan kapan saja</small></div></div>
          </div>
          <div id="produk">
            <ProductGrid
              products={filtered}
              sort={sort}
              onSort={setSort}
              total={filtered.length}
              query={query}
              onDetail={setDetail}
              onAdd={addToCart}
            />
          </div>
        </>
      )}

      {page === 'checkout' &&
        (cart.length > 0 ? (
          <Checkout
            cart={cart}
            subtotal={subtotal}
            onBack={() => navigate('home')}
            onPlaceOrder={placeOrder}
          />
        ) : (
          <main className="container page">
            <div className="empty-state big">
              <ShoppingCart className="empty-icon" size={52} strokeWidth={1.5} />
              <h2>Keranjang masih kosong</h2>
              <p>Tambahkan sparepart dulu sebelum checkout.</p>
              <button className="btn-primary" onClick={() => navigate('home')}>Mulai Belanja</button>
            </div>
          </main>
        ))}

      {page === 'orders' && (
        <Orders orders={orders} onTrack={openTracking} onShop={() => navigate('home')} />
      )}

      {page === 'track' && (
        <Tracking
          initialResi={trackResi}
          orders={orders}
          onAdvance={advanceOrder}
          onShop={() => navigate('home')}
        />
      )}

      <Footer onTrack={() => openTracking('')} onShop={() => navigate('home')} />

      <BottomNav
        page={page}
        onNavigate={navigate}
        onCart={() => setCartOpen(true)}
        cartCount={cartCount}
      />

      {cartOpen && (
        <CartDrawer
          cart={cart}
          subtotal={subtotal}
          onClose={() => setCartOpen(false)}
          onChangeQty={changeQty}
          onCheckout={() => {
            setCartOpen(false)
            navigate('checkout')
          }}
        />
      )}

      {detail && (
        <ProductDetail
          product={detail}
          onClose={() => setDetail(null)}
          onAdd={addToCart}
          onBuyNow={buyNow}
        />
      )}

      {toast && <div className="toast" role="status"><CircleCheck size={15} /> {toast}</div>}
    </div>
  )
}
