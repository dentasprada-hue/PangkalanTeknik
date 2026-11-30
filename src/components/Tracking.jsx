import { useEffect, useState } from 'react'
import { ArrowRight, Check, FastForward, Info, MapPin, Package, ShoppingBag } from 'lucide-react'
import { stages, trackShipment } from '../services/trackingApi.js'

export default function Tracking({ initialResi, orders, onAdvance, onShop }) {
  const [resi, setResi] = useState(initialResi || '')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = async (value) => {
    setLoading(true)
    setError('')
    try {
      const data = await trackShipment(value, orders)
      setResult(data)
    } catch (err) {
      setResult(null)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (initialResi) {
      setResi(initialResi)
      run(initialResi)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialResi])

  const submit = (event) => {
    event.preventDefault()
    run(resi)
  }

  const advance = async () => {
    if (!result?.order) return
    setLoading(true)
    try {
      const updated = await onAdvance(result.order.id)
      if (updated) {
        const data = await trackShipment(updated.resi, [updated])
        setResult(data)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="container page track-page">
      <h1 className="page-title">Lacak Paket</h1>
      <p className="page-subtitle">Masukkan nomor resi atau ID pesanan untuk melihat posisi paket.</p>

      <form className="track-search panel" onSubmit={submit}>
        <div className="track-input">
          <Package size={20} strokeWidth={1.8} />
          <input
            value={resi}
            onChange={(event) => setResi(event.target.value)}
            placeholder="Contoh: JNE1234567890 atau PT12345678"
            aria-label="Nomor resi"
          />
        </div>
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? 'Mencari...' : 'Lacak'}
        </button>
      </form>

      {orders.length > 0 && (
        <div className="recent-resi">
          <span>Pesanan terakhir:</span>
          {orders.slice(0, 3).map((order) => (
            <button key={order.id} onClick={() => { setResi(order.resi); run(order.resi) }}>
              {order.resi}
            </button>
          ))}
        </div>
      )}

      {error && <p className="form-error track-error">{error}</p>}

      {result && (
        <section className="panel tracking-result">
          <div className="tracking-header">
            <div>
              <span className="tracking-label">Nomor Resi</span>
              <h2>{result.resi}</h2>
              <span>{result.courier}</span>
            </div>
            <span className={`status-badge status-${result.stage}`}>{result.status}</span>
          </div>

          <div className="tracking-route">
            <div className="route-detail">
              <span className="tracking-label">Dikirim dari</span>
              <strong>Pangkalan Teknik, Jakarta Pusat</strong>
            </div>
            <ArrowRight className="route-arrow" size={20} />
            <div className="route-detail">
              <span className="tracking-label">Ditujukan ke</span>
              <strong>{result.destination}</strong>
            </div>
          </div>

          <div className="stepper">
            <div className="stepper-line">
              <span style={{ width: `${(result.stage / (stages.length - 1)) * 100}%` }} />
            </div>
            {stages.map((stage, index) => (
              <div className={`step ${index <= result.stage ? 'done' : ''}`} key={stage.code}>
                <span className="step-dot">
                  {index <= result.stage ? <Check size={14} strokeWidth={3} /> : index + 1}
                </span>
                <small>{stage.label}</small>
              </div>
            ))}
          </div>

          <div className="timeline">
            <h3>Riwayat Perjalanan Paket</h3>
            {[...result.history].reverse().map((item, index) => (
              <div className={`timeline-item ${index === 0 ? 'latest' : ''}`} key={`${item.code}-${item.time}`}>
                <span className="timeline-dot" />
                <div>
                  <strong>{item.label}</strong>
                  <p>{item.description}</p>
                  <small>{item.time} · {item.location}</small>
                </div>
              </div>
            ))}
          </div>

          <div className="tracking-footer">
            <p className="demo-note">
              <Info size={14} />
              <span>Mode simulasi: status berjalan otomatis setiap beberapa detik untuk keperluan demo.</span>
            </p>
            {result.order ? (
              <button className="btn-outline" onClick={advance} disabled={loading}>
                <FastForward size={15} /> Simulasikan Update Status
              </button>
            ) : (
              <button className="btn-outline" onClick={onShop}><ShoppingBag size={15} /> Belanja Sparepart</button>
            )}
          </div>
        </section>
      )}
    </main>
  )
}
