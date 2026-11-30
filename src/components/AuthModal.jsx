import { useState } from 'react'
import { Lock, Mail, Phone, User, X } from 'lucide-react'
import { supabase } from '../lib/supabase.js'

const initialForm = { name: '', phone: '', email: '', password: '' }

export default function AuthModal({ onClose, onSuccess }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }))

  const switchMode = (next) => {
    setMode(next)
    setError('')
    setInfo('')
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setInfo('')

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
        if (!data.session) {
          setInfo('Akun berhasil dibuat. Cek email untuk verifikasi, lalu masuk kembali.')
          setMode('login')
          return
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
            ? 'Masuk untuk melihat pesanan dan lokasi pengirimanmu.'
            : 'Daftar gratis, lalu lengkapi alamat sebelum checkout.'}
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
            <div className="modal-input"><Mail size={16} /><input value={form.email} onChange={update('email')} placeholder="nama@email.com" type="email" autoComplete="email" /></div>
          </label>
          <label className="modal-field">
            <span>Password</span>
            <div className="modal-input"><Lock size={16} /><input value={form.password} onChange={update('password')} placeholder="Minimal 6 karakter" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></div>
          </label>

          {error && <p className="form-error">{error}</p>}
          {info && <p className="modal-info">{info}</p>}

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
