import { useEffect, useMemo, useRef, useState } from 'react'
import { BadgeCheck, CircleCheck, MapPin, ShoppingCart, Truck, Wallet } from 'lucide-react'
import AuthModal from './components/AuthModal.jsx'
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
import ProfileModal from './components/ProfileModal.jsx'
import Tracking from './components/Tracking.jsx'
import { categories, products as fallbackProducts } from './data/products.js'
import { supabase } from './lib/supabase.js'
import {
  advanceOrderStage,
  createOrder,
  getOrders,
  getProfile,
  getProducts,
  saveProfile,
} from './services/storeApi.js'
import { isProfileComplete } from './utils/profile.js'

const CART_KEY = 'pangkalan-teknik-cart'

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
  const [products, setProducts] = useState(fallbackProducts)

  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [profileReady, setProfileReady] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [continueAfterProfile, setContinueAfterProfile] = useState(false)

  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [cart, setCart] = useState(() => readStorage(CART_KEY, []))
  const [cartOpen, setCartOpen] = useState(false)
  const [detail, setDetail] = useState(null)
  const [trackResi, setTrackResi] = useState('')
  const [toast, setToast] = useState('')

  const toastTimer = useRef(null)
  const pendingCheckout = useRef(false)

  const showToast = (message) => {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2800)
  }

  const navigate = (next) => {
    setPage(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  // ---------- Auth ----------
  useEffect(() => {
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setUser(data.session?.user || null)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      setUser(session?.user || null)
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  // ---------- Katalog dari Supabase (fallback lokal jika gagal) ----------
  useEffect(() => {
    let active = true
    getProducts()
      .then((rows) => {
        if (active && rows.length) setProducts(rows)
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  // ---------- Profil milik user ----------
  useEffect(() => {
    let active = true
    setProfile(null)
    setProfileReady(false)
    if (!user) {
      return () => { active = false }
    }

    getProfile(user.id)
      .then(async (row) => {
        if (!active) return
        if (row) {
          setProfile(row)
          setProfileReady(true)
          return
        }
        const created = await saveProfile(user.id, {
          fullName: user.user_metadata?.full_name || '',
          phone: user.user_metadata?.phone || '',
          address: '',
          city: '',
          province: '',
          postalCode: '',
          label: 'Rumah',
        })
        if (active) {
          setProfile(created)
          setProfileReady(true)
        }
      })
      .catch((err) => {
        if (active) {
          setProfileReady(true)
          showToast('Gagal memuat profil: ' + err.message)
        }
      })

    return () => { active = false }
  }, [user])

  // ---------- Pesanan milik user (RLS memisahkan tiap akun) ----------
  useEffect(() => {
    let active = true
    if (!user) {
      setOrders([])
      setOrdersLoading(false)
      return () => { active = false }
    }

    setOrdersLoading(true)
    getOrders(user.id)
      .then((rows) => { if (active) setOrders(rows) })
      .catch((err) => { if (active) showToast('Gagal memuat pesanan: ' + err.message) })
      .finally(() => { if (active) setOrdersLoading(false) })

    return () => { active = false }
  }, [user])

  // Lanjutkan checkout setelah login / profil selesai dimuat.
  useEffect(() => {
    if (!pendingCheckout.current || !user || !profileReady) return
    pendingCheckout.current = false
    if (isProfileComplete(profile)) navigate('checkout')
    else {
      setContinueAfterProfile(true)
      setProfileOpen(true)
    }
  }, [user, profile, profileReady])

  // ---------- Keranjang per akun ----------
  const cartKey = user ? `${CART_KEY}:${user.id}` : CART_KEY

  useEffect(() => {
    setCart(readStorage(cartKey, []))
  }, [cartKey])

  useEffect(() => {
    localStorage.setItem(cartKey, JSON.stringify(cart))
  }, [cart, cartKey])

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
  }, [query, category, sort, products])

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0)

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

  const startCheckout = () => {
    setCartOpen(false)
    if (!user) {
      pendingCheckout.current = true
      setAuthOpen(true)
      showToast('Masuk atau daftar dulu untuk checkout.')
      return
    }
    if (!profileReady) {
      showToast('Tunggu data akun selesai dimuat.')
      return
    }
    if (!isProfileComplete(profile)) {
      setContinueAfterProfile(true)
      setProfileOpen(true)
      showToast('Lengkapi nama, nomor HP, dan alamat dulu ya.')
      return
    }
    navigate('checkout')
  }

  const buyNow = (product, qty) => {
    addToCart(product, qty)
    startCheckout()
  }

  const handleAuthSuccess = (message) => {
    showToast(message)
  }

  const handleCloseAuth = () => {
    pendingCheckout.current = false
    setAuthOpen(false)
  }

  const handleSaveProfile = async (form) => {
    if (!user) throw new Error('Masuk dulu untuk menyimpan alamat.')
    const row = await saveProfile(user.id, form)
    setProfile(row)
    showToast('Alamat berhasil disimpan.')
    if (continueAfterProfile) {
      setContinueAfterProfile(false)
      navigate('checkout')
    }
  }

  const handleCloseProfile = () => {
    setProfileOpen(false)
    setContinueAfterProfile(false)
  }

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
      setUser(null)
      setProfile(null)
      setOrders([])
      handleCloseProfile()
      navigate('home')
      showToast('Berhasil keluar akun.')
    } catch (err) {
      showToast('Gagal keluar akun: ' + err.message)
    }
  }

  const placeOrder = async ({ courier, payment, shipping, note }) => {
    if (!user || !isProfileComplete(profile)) {
      setProfileOpen(true)
      return
    }
    setSubmitting(true)
    try {
      const order = await createOrder({
        userId: user.id,
        profile,
        lines: cart,
        subtotal,
        shipping,
        courier,
        payment,
        note,
      })
      setOrders((current) => [order, ...current])
      setCart([])
      navigate('orders')
      showToast('Pesanan berhasil dibuat! Lacak paketmu di sini.')
    } catch (err) {
      showToast('Gagal membuat pesanan: ' + err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const openTracking = (resi = '') => {
    setTrackResi(resi)
    navigate('track')
  }

  const advanceOrder = async (id) => {
    const current = orders.find((order) => order.id === id)
    if (!current) return null
    try {
      const updated = await advanceOrderStage(current.dbId, (current.stageOffset || 0) + 1)
      setOrders((list) => list.map((order) => (order.id === id ? updated : order)))
      return updated
    } catch (err) {
      showToast('Gagal update status: ' + err.message)
      return null
    }
  }

  const openAccount = () => {
    if (user) setProfileOpen(true)
    else setAuthOpen(true)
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
          user={user}
          profile={profile}
          onAccount={openAccount}
          onEditLocation={openAccount}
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
            profile={profile}
            onBack={() => navigate('home')}
            onEditProfile={() => setProfileOpen(true)}
            onPlaceOrder={placeOrder}
            submitting={submitting}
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
        <Orders
          orders={orders}
          loading={ordersLoading}
          user={user}
          onTrack={openTracking}
          onShop={() => navigate('home')}
          onLogin={() => setAuthOpen(true)}
        />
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
          onCheckout={startCheckout}
        />
      )}

      {detail && (
        <ProductDetail
          product={detail}
          profile={profile}
          onClose={() => setDetail(null)}
          onAdd={addToCart}
          onBuyNow={buyNow}
        />
      )}

      {authOpen && (
        <AuthModal onClose={handleCloseAuth} onSuccess={handleAuthSuccess} />
      )}

      {profileOpen && (
        <ProfileModal
          profile={profile}
          email={user?.email}
          required={continueAfterProfile}
          onSave={handleSaveProfile}
          onLogout={handleLogout}
          onClose={handleCloseProfile}
        />
      )}

      {toast && <div className="toast" role="status"><CircleCheck size={15} /> {toast}</div>}
    </div>
  )
}
