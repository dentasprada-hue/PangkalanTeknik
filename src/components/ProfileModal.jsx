import { useState } from 'react'
import { LocateFixed, LogOut, MapPin, ShieldCheck, X } from 'lucide-react'
import { getMapEmbedUrl, reverseGeocode } from '../services/locationApi.js'
import { profileToForm } from '../utils/profile.js'

export default function ProfileModal({ profile, email, onSave, onLogout, onClose, required }) {
  const [form, setForm] = useState(() => profileToForm(profile))
  const [error, setError] = useState('')
  const [locationInfo, setLocationInfo] = useState('')
  const [locating, setLocating] = useState(false)
  const [loading, setLoading] = useState(false)

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }))

  const useMyLocation = () => {
    setError('')
    setLocationInfo('')
    if (!navigator.geolocation) {
      setError('Browser tidak mendukung lokasi. Isi alamat manual ya.')
      return
    }

    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        setForm((current) => ({
          ...current,
          latitude: String(latitude),
          longitude: String(longitude),
        }))
        setLocationInfo(`Titik lokasi didapat (${latitude.toFixed(5)}, ${longitude.toFixed(5)}). Wilayah sekitar diisi otomatis.`)

        try {
          const place = await reverseGeocode(latitude, longitude)
          setForm((current) => ({ ...current, ...place }))
          setLocationInfo(`Titik lokasi didapat (${latitude.toFixed(5)}, ${longitude.toFixed(5)}). Wilayah diisi otomatis — tetap isi detail alamat ya.`)
        } catch (err) {
          setLocationInfo(`Titik lokasi tersimpan, tapi alamat otomatis gagal: ${err.message}. Isi alamat manual ya.`)
        } finally {
          setLocating(false)
        }
      },
      (geoError) => {
        setLocating(false)
        setError(
          geoError.code === 1
            ? 'Izin lokasi ditolak. Aktifkan izin lokasi di browser atau isi alamat manual.'
            : 'Lokasi belum tersedia. Coba lagi atau isi alamat manual.',
        )
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    )
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!form.fullName.trim()) {
      setError('Nama lengkap wajib diisi.')
      return
    }
    if (form.phone.replace(/\D/g, '').length < 9) {
      setError('Nomor HP tidak valid.')
      return
    }
    if (!form.address.trim() || !form.city.trim()) {
      setError('Alamat sekitar dan kota wajib diisi.')
      return
    }
    if (!form.addressDetail.trim()) {
      setError('Detail alamat (nomor rumah/patokan) wajib diisi.')
      return
    }

    setLoading(true)
    try {
      await onSave(form)
      onClose()
    } catch (err) {
      setError(err.message || 'Gagal menyimpan alamat.')
    } finally {
      setLoading(false)
    }
  }

  const mapUrl = getMapEmbedUrl(form.latitude, form.longitude)

  return (
    <div className="overlay" onClick={onClose}>
      <div className="form-profile-modal form-modal" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
        <button className="icon-button modal-close" onClick={onClose} aria-label="Tutup"><X size={17} /></button>
        <h2>Alamat Pengiriman</h2>
        <p className="modal-subtitle">
          {required
            ? 'Lengkapi data ini dulu sebelum bisa checkout.'
            : 'Data ini dipakai sebagai lokasi dan alamat pengirimanmu.'}
        </p>

        {email && <p className="modal-account">Akun: {email}</p>}

        <form onSubmit={submit}>
          <div className="form-grid">
            <label className="full">
              Nama Lengkap
              <input value={form.fullName} onChange={update('fullName')} placeholder="Nama lengkap sesuai identitas" />
            </label>
            <label>
              Nomor HP
              <input value={form.phone} onChange={update('phone')} placeholder="08xxxxxxxxxx" inputMode="tel" />
            </label>
            <label>
              Label Alamat
              <select value={form.label} onChange={update('label')}>
                <option value="Rumah">Rumah</option>
                <option value="Kantor">Kantor</option>
                <option value="Gudang">Gudang</option>
              </select>
            </label>

            <div className="location-action full">
              <button className="btn-outline" type="button" onClick={useMyLocation} disabled={locating}>
                <LocateFixed size={15} /> {locating ? 'Mencari lokasi...' : 'Gunakan Lokasi Saya'}
              </button>
              <small>Titik lokasi otomatis terisi. Detail alamat tetap kamu isi sendiri.</small>
            </div>

            {mapUrl && (
              <div className="location-map full">
                <iframe
                  title="Peta titik lokasi saat ini"
                  src={mapUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <span>
                  <MapPin size={13} /> Titik tersimpan: {Number(form.latitude).toFixed(5)}, {Number(form.longitude).toFixed(5)}
                </span>
              </div>
            )}

            {locationInfo && <p className="modal-info location-info full">{locationInfo}</p>}

            <label className="full">
              Alamat Sekitar (otomatis dari lokasi)
              <textarea value={form.address} onChange={update('address')} rows="2" placeholder="Kelurahan, kecamatan, kota — bisa diubah" />
            </label>
            <label className="full">
              Detail Alamat (wajib diisi)
              <textarea
                value={form.addressDetail}
                onChange={update('addressDetail')}
                rows="2"
                placeholder="Contoh: Jl. Sultan Agung No. 12, RT 04/RW 10, dekat halte"
              />
            </label>
            <label>
              Kota / Kabupaten
              <input value={form.city} onChange={update('city')} placeholder="Contoh: Jakarta Selatan" />
            </label>
            <label>
              Provinsi
              <input value={form.province} onChange={update('province')} placeholder="Contoh: DKI Jakarta" />
            </label>
            <label>
              Kode Pos
              <input value={form.postalCode} onChange={update('postalCode')} placeholder="Contoh: 12850" inputMode="numeric" />
            </label>
          </div>

          {error && <p className="form-error">{error}</p>}

          <p className="modal-secure"><ShieldCheck size={14} /> Alamat tersimpan di akunmu dan hanya kamu yang bisa melihatnya.</p>

          <div className="modal-actions-row">
            <button className="btn-outline" type="button" onClick={onClose}>Batal</button>
            <button className="btn-primary" type="submit" disabled={loading}>
              <MapPin size={15} /> {loading ? 'Menyimpan...' : 'Simpan Alamat'}
            </button>
          </div>
        </form>

        {onLogout && (
          <button className="logout-link" type="button" onClick={onLogout}>
            <LogOut size={14} /> Keluar Akun
          </button>
        )}
      </div>
    </div>
  )
}
