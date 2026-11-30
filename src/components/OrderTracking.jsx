import { useState } from 'react'
import { ArrowRight, Check, FastForward, Info } from 'lucide-react'
import { buildTrackingResult, stages } from '../services/trackingApi.js'

export default function OrderTracking({ order, onAdvance }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const result = buildTrackingResult(order.resi, [order])
  const isDone = result.stage >= stages.length - 1

  const advance = async () => {
    setLoading(true)
    setError('')
    try {
      const updated = await onAdvance(order.id)
      if (!updated) setError('Gagal memperbarui status pesanan.')
    } catch (err) {
      setError(err.message || 'Gagal memperbarui status pesanan.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="order-track-panel" aria-label={`Lacak pesanan ${order.id}`}>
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
          <span>
            {result.isManual
              ? `Status diperbarui toko${result.trackingProvider && result.trackingProvider !== 'manual' ? ` via ${result.trackingProvider}` : ''}.`
              : 'Mode simulasi: status naik otomatis setiap beberapa detik.'}
          </span>
        </p>
        {isDone ? (
          <span className="track-done"><Check size={15} /> Paket sudah sampai.</span>
        ) : result.isManual ? (
          <span className="track-done"><Check size={15} /> Menunggu update berikutnya dari toko.</span>
        ) : (
          <button className="btn-outline" onClick={advance} disabled={loading}>
            <FastForward size={15} /> {loading ? 'Memperbarui...' : 'Simulasikan Update Status'}
          </button>
        )}
      </div>

      {error && <p className="form-error">{error}</p>}
    </section>
  )
}
