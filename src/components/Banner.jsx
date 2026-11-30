import { useEffect, useState } from 'react'
import { BusFront, Package, Truck } from 'lucide-react'

const slides = [
  {
    eyebrow: 'PANGKALAN TEKNIK',
    title: 'Sparepart Bus Original, Harga Bersahabat',
    subtitle: 'Diskon sampai 25% untuk semua handle, spion, kursi & seatbelt.',
    action: 'Belanja Sekarang',
    Icon: BusFront,
    bg: 'linear-gradient(120deg, #60a5fa 0%, #2563eb 55%, #1e3a8a 100%)',
  },
  {
    eyebrow: 'GRATIS ONGKIR',
    title: 'Kirim ke Seluruh Jabodetabek',
    subtitle: 'Minimal belanja Rp500.000, ongkir ditanggung toko.',
    action: 'Lihat Promo',
    Icon: Package,
    bg: 'linear-gradient(120deg, #38bdf8 0%, #0284c7 55%, #075985 100%)',
  },
  {
    eyebrow: 'LAKAC PAKET',
    title: 'Pesanan Mudah Dilacak',
    subtitle: 'Cek posisi paketmu langsung dari menu Pesanan Saya.',
    action: 'Lihat Pesanan',
    target: 'orders',
    Icon: Truck,
    bg: 'linear-gradient(120deg, #93c5fd 0%, #3b82f6 55%, #1d4ed8 100%)',
  },
]

export default function Banner({ onAction, onOrders }) {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setActive((current) => (current + 1) % slides.length), 5000)
    return () => clearInterval(timer)
  }, [])

  const slide = slides[active]
  const SlideIcon = slide.Icon

  return (
    <section className="hero container" style={{ background: slide.bg }}>
      <div className="hero-content">
        <span className="hero-eyebrow">{slide.eyebrow}</span>
        <h1>{slide.title}</h1>
        <p>{slide.subtitle}</p>
        <button className="hero-cta" onClick={slide.target === 'orders' ? onOrders : onAction}>{slide.action}</button>
      </div>
      <div className="hero-art" aria-hidden="true">
        <SlideIcon size={150} strokeWidth={1.35} />
      </div>
      <div className="hero-dots">
        {slides.map((item, index) => (
          <button
            key={item.title}
            className={index === active ? 'active' : ''}
            onClick={() => setActive(index)}
            aria-label={`Slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  )
}
