export default function Footer({ onTrack, onShop }) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <h3>🔧 Pangkalan Teknik</h3>
          <p>
            Toko sparepart bus & truk. Menyediakan handle, spion, kursi, seatbelt,
            dan komponen lainnya dengan harga bersahabat.
          </p>
        </div>
        <div>
          <h4>Belanja</h4>
          <button onClick={onShop}>Semua Produk</button>
          <button onClick={onTrack}>Lacak Pesanan</button>
        </div>
        <div>
          <h4>Kontak</h4>
          <p>📍 Jakarta Pusat, Indonesia</p>
          <p>📞 0812-3456-7890 (demo)</p>
          <p>✉️ halo@pangkalanteknik.id</p>
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} Pangkalan Teknik. Dibuat untuk usaha keluarga.</div>
    </footer>
  )
}
