import { LayoutGrid, Mail, MapPin, Phone, ReceiptText, Wrench } from 'lucide-react'

export default function Footer({ onOrders, onShop }) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <h3><Wrench size={18} /> Pangkalan Teknik</h3>
          <p>
            Toko sparepart bus &amp; truk. Menyediakan handle, spion, kursi, seatbelt,
            dan komponen lainnya dengan harga bersahabat.
          </p>
        </div>
        <div>
          <h4>Belanja</h4>
          <button onClick={onShop}><LayoutGrid size={13} /> Semua Produk</button>
          <button onClick={onOrders}><ReceiptText size={13} /> Pesanan Saya</button>
        </div>
        <div>
          <h4>Kontak</h4>
          <p className="contact-line"><MapPin size={14} /> Jakarta Pusat, Indonesia</p>
          <p className="contact-line"><Phone size={14} /> 0812-3456-7890 (demo)</p>
          <p className="contact-line"><Mail size={14} /> halo@pangkalanteknik.id</p>
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} Pangkalan Teknik. Dibuat untuk usaha keluarga.</div>
    </footer>
  )
}
