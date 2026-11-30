import { useState } from 'react'
import { LogOut, MapPin, ShieldCheck, X } from 'lucide-react'
import { profileToForm } from '../utils/profile.js'

export default function ProfileModal({ profile, email, onSave, onLogout, onClose, required }) {
  const [form, setForm] = useState(() => profileToForm(profile))
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }))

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
      setError('Alamat lengkap dan kota wajib diisi.')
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
            <label className="full">
              Alamat Lengkap
              <textarea value={form.address} onChange={update('address')} rows="3" placeholder="Jalan, nomor rumah, RT/RW, kecamatan" />
            </label>
            <label>
              Kota / Kabupaten
              <input value={form.city} onChange={update('city')} placeholder="Contoh: Jakarta Pusat" />
            </label>
            <label>
              Provinsi
              <input value={form.province} onChange={update('province')} placeholder="Contoh: DKI Jakarta" />
            </label>
            <label>
              Kode Pos
              <input value={form.postalCode} onChange={update('postalCode')} placeholder="Contoh: 10110" inputMode="numeric" />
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
