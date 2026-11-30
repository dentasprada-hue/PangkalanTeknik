import { useState } from 'react'
import { Eye, EyeOff, Lock, Mail, Phone, User, X } from 'lucide-react'
import { supabase } from '../lib/supabase.js'

const initialForm = { name: '', phone: '', email: '', password: '' }

export default function AuthModal({ onClose, onSuccess }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState(initialForm)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }))

  const switchMode = (next) => {
    setMode(next)
    setError('')
    setShowPassword(false)
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')

    if (!form.email.trim() || !form.password) {
      setError('Email dan password wajib diisi.')
      return
    }
    if (form.password.length < 6) {
      setError('Password minimal 6 karakter.')
      return
    }
    if (mode === 'register' && !form.name.trim()) {
      setError('Nama lengkap wajib diisi.')
      return
    }

    setLoading(true)
    try {
      if (mode === 'register') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: form.email.trim(),
          password: form.password,
          options: {
            data: {
              full_name: form.name.trim(),
              phone: form.phone.trim(),
            },
          },
        })
        if (signUpError) throw signUpError

        // Autoconfirm sudah aktif, tapi kalau session belum ada langsung masuk
        // dengan kredensial yang baru dibuat (tanpa email verifikasi).
        if (!data.session) {
          const { error: signInError } = await supabase.auth.signInWithPassword({
            email: form.email.trim(),
            password: form.password,
          })
          if (signInError) {
            throw new Error('Akun dibuat, tapi gagal masuk otomatis. Coba masuk dengan email dan password yang sama.')
          }
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: form.email.trim(),
          password: form.password,
        })
        if (signInError) throw signInError
      }
      onSuccess?.(mode === 'register' ? 'Registrasi berhasil. Lengkapi alamat sebelum checkout.' : 'Berhasil masuk.')
      onClose()
    } catch (err) {
      setError(err.message || 'Gagal memproses akun.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="form-modal" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
        <button className="icon-button modal-close" onClick={onClose} aria-label="Tutup"><X size={17} /></button>
        <h2>{mode === 'login' ? 'Masuk ke Akun' : 'Buat Akun Baru'}</h2>
        <p className="modal-subtitle">
          {mode === 'login'
            ? 'Masuk pakai Gmail/email yang kamu pakai sehari-hari.'
            : 'Daftar pakai Gmail/email kamu. Langsung masuk, tanpa verifikasi.'}
        </p>

        <div className="modal-tabs">
          <button className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')} type="button">Masuk</button>
          <button className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')} type="button">Daftar</button>
        </div>

        <form onSubmit={submit}>
          {mode === 'register' && (
            <>
              <label className="modal-field">
                <span>Nama Lengkap</span>
                <div className="modal-input"><User size={16} /><input value={form.name} onChange={update('name')} placeholder="Sesuai identitas" /></div>
              </label>
              <label className="modal-field">
                <span>Nomor HP</span>
                <div className="modal-input"><Phone size={16} /><input value={form.phone} onChange={update('phone')} placeholder="08xxxxxxxxxx" inputMode="tel" /></div>
              </label>
            </>
          )}
          <label className="modal-field">
            <span>Email</span>
            <div className="modal-input"><Mail size={16} /><input value={form.email} onChange={update('email')} placeholder="nama@gmail.com" type="email" autoComplete="email" /></div>
            <small className="field-hint">Boleh pakai Gmail atau email lain yang kamu pakai.</small>
          </label>
          <label className="modal-field">
            <span>Password</span>
            <div className="modal-input">
              <Lock size={16} />
              <input
                value={form.password}
                onChange={update('password')}
                placeholder="Minimal 6 karakter"
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              <button
                className="password-toggle"
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                title={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          {error && <p className="form-error">{error}</p>}

          <button className="btn-primary full modal-actions" type="submit" disabled={loading}>
            {loading ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar'}
          </button>
        </form>

        <p className="modal-switch">
          {mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
          <button type="button" onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Daftar sekarang' : 'Masuk'}
          </button>
        </p>
      </div>
    </div>
  )
}
