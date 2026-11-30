import { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useLocalSearchParams } from 'expo-router'
import Field from '../src/components/Field.jsx'
import Screen from '../src/components/Screen.jsx'
import StatusPill from '../src/components/StatusPill.jsx'
import { dateLabel, fullAddress, rupiah } from '../src/lib/format.js'
import { STATUS_LABELS } from '../src/lib/status.js'
import { colors, ui } from '../src/lib/theme.js'
import { applyTrackingSync, getOrderById, updateOrderStatus } from '../src/services/adminApi.js'
import { syncTracking } from '../src/services/trackingProvider.js'

export default function OrderDetailScreen() {
  const params = useLocalSearchParams()
  const id = params.id
  const [order, setOrder] = useState(null)
  const [status, setStatus] = useState(0)
  const [resi, setResi] = useState('')
  const [courier, setCourier] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const row = await getOrderById(id)
      if (!row) {
        setError('Pesanan tidak ditemukan.')
        return
      }
      setOrder(row)
      setStatus(row.status)
      setResi(row.resi)
      setCourier(row.courier)
    } catch (err) {
      setError(err.message || 'Gagal memuat pesanan.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  const save = async () => {
    if (!order) return
    setSaving(true)
    setError('')
    try {
      const updated = await updateOrderStatus({ order, status, resi, courier })
      setOrder(updated)
      Alert.alert('Tersimpan', 'Status pesanan berhasil diperbarui.')
    } catch (err) {
      setError(err.message || 'Status gagal disimpan.')
    } finally {
      setSaving(false)
    }
  }

  const refreshTracking = async () => {
    if (!order) return
    setSyncing(true)
    try {
      const result = await syncTracking({ resi: order.resi, courier: order.courier, order })
      if (!result.ok) {
        Alert.alert('Belum ada API ekspedisi', result.message)
        return
      }
      const updated = await applyTrackingSync(order, result)
      setOrder(updated)
      setStatus(updated.status)
      setResi(updated.resi)
      setCourier(updated.courier)
      Alert.alert('Tracking diperbarui', `Status dari ${result.provider}: ${STATUS_LABELS[updated.status]}`)
    } catch (err) {
      Alert.alert('Gagal', err.message || 'Tracking gagal diperbarui.')
    } finally {
      setSyncing(false)
    }
  }

  return (
    <Screen
      title="Detail Pesanan"
      subtitle={order ? `${order.id} · ${dateLabel(order.createdAt)}` : 'Memuat pesanan...'}
    >
      {loading ? <ActivityIndicator color={colors.primary} /> : null}
      {error ? <Text style={ui.error}>{error}</Text> : null}

      {order ? (
        <>
          <View style={ui.card}>
            <View style={ui.between}>
              <Text style={styles.section}>Status Saat Ini</Text>
              <StatusPill status={order.status} />
            </View>
            <View style={styles.statusGrid}>
              {STATUS_LABELS.map((label, index) => (
                <Pressable
                  key={label}
                  style={[styles.statusButton, status === index && styles.statusButtonActive]}
                  onPress={() => setStatus(index)}
                >
                  <Text style={[styles.statusNumber, status === index && styles.statusTextActive]}>
                    {index + 1}
                  </Text>
                  <Text style={[styles.statusLabel, status === index && styles.statusTextActive]}>
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Field
              label="Nomor Resi"
              value={resi}
              onChangeText={setResi}
              autoCapitalize="characters"
            />
            <Field label="Ekspedisi" value={courier} onChangeText={setCourier} />
            <Pressable
              style={[ui.button, saving && ui.buttonDisabled]}
              onPress={save}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={ui.buttonText}>Simpan Status</Text>
              )}
            </Pressable>
            <Pressable style={ui.ghostButton} onPress={refreshTracking} disabled={syncing}>
              <View style={styles.rowCenter}>
                {syncing ? (
                  <ActivityIndicator color={colors.primary} size="small" />
                ) : (
                  <Feather name="refresh-cw" size={15} color={colors.primary} />
                )}
                <Text style={ui.ghostButtonText}>
                  {syncing ? 'Menghubungi ekspedisi...' : 'Coba Lacak Otomatis'}
                </Text>
              </View>
            </Pressable>
            <Text style={ui.hint}>
              {order.trackingProvider
                ? `Sumber status terakhir: ${order.trackingProvider}`
                : 'Belum ada sinkronisasi ekspedisi. Gunakan status manual.'}
            </Text>
          </View>

          <View style={ui.card}>
            <Text style={styles.section}>Penerima</Text>
            <InfoRow label="Nama" value={order.customer.name} />
            <InfoRow label="HP" value={order.customer.phone} />
            <InfoRow label="Alamat" value={fullAddress(order.customer)} />
            {order.customer.note ? <InfoRow label="Catatan" value={order.customer.note} /> : null}
          </View>

          <View style={ui.card}>
            <Text style={styles.section}>Item Pesanan</Text>
            {order.items.map((item) => (
              <View style={styles.itemRow} key={item.id}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={ui.hint}>
                    {rupiah(item.price)} × {item.qty}
                  </Text>
                </View>
                <Text style={styles.itemTotal}>{rupiah(item.price * item.qty)}</Text>
              </View>
            ))}
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{rupiah(order.total)}</Text>
            </View>
            <Text style={ui.hint}>
              Subtotal {rupiah(order.subtotal)} · Ongkir {rupiah(order.shipping)} · {order.payment}
            </Text>
          </View>

          {order.trackingHistory.length > 0 ? (
            <View style={ui.card}>
              <Text style={styles.section}>Riwayat Status</Text>
              {[...order.trackingHistory].reverse().slice(0, 8).map((item, index) => (
                <View style={styles.historyRow} key={`${item.time}-${index}`}>
                  <View style={styles.historyDot} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.historyLabel}>{item.label || item.status}</Text>
                    {item.description ? <Text style={ui.hint}>{item.description}</Text> : null}
                    <Text style={ui.hint}>{dateLabel(item.time)}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}
        </>
      ) : null}
    </Screen>
  )
}

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || '-'}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  section: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.ink,
    marginBottom: 6,
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  statusButton: {
    width: '47%',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusButtonActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  statusNumber: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.background,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '800',
    fontSize: 12,
  },
  statusLabel: {
    flex: 1,
    fontSize: 12,
    color: colors.muted,
    fontWeight: '600',
  },
  statusTextActive: {
    color: colors.primaryDark,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 5,
  },
  infoLabel: {
    width: 64,
    color: colors.muted,
    fontSize: 13,
  },
  infoValue: {
    flex: 1,
    color: colors.ink,
    fontSize: 13,
    lineHeight: 19,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
  },
  itemTotal: {
    color: colors.ink,
    fontWeight: '700',
    fontSize: 13,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.primaryDark,
  },
  historyRow: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 7,
  },
  historyDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.primary,
    marginTop: 5,
  },
  historyLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
})
