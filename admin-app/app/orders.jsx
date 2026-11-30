import { useCallback, useState } from 'react'
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useFocusEffect, useRouter } from 'expo-router'
import Field from '../src/components/Field.jsx'
import Screen from '../src/components/Screen.jsx'
import StatusPill from '../src/components/StatusPill.jsx'
import { dateLabel, rupiah } from '../src/lib/format.js'
import { colors, ui } from '../src/lib/theme.js'
import { listOrders } from '../src/services/adminApi.js'

const FILTERS = [
  { label: 'Semua', value: null },
  { label: 'Berjalan', value: 'running' },
  { label: 'Selesai', value: 'done' },
]

export default function OrdersScreen() {
  const router = useRouter()
  const [orders, setOrders] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const rows = await listOrders(search)
      setOrders(
        rows.filter((order) => {
          if (filter === 'running') return order.status < 4
          if (filter === 'done') return order.status === 4
          return true
        }),
      )
    } catch (err) {
      setError(err.message || 'Gagal memuat pesanan.')
    } finally {
      setLoading(false)
    }
  }, [search, filter])

  useFocusEffect(
    useCallback(() => {
      load()
    }, [load]),
  )

  return (
    <Screen
      title="Pesanan"
      subtitle="Update status dan nomor resi. Perubahan langsung tampil di website."
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} colors={[colors.primary]} />}
    >
      <Field
        placeholder="Cari ID, resi, nama, atau kota..."
        value={search}
        onChangeText={setSearch}
        autoCapitalize="none"
      />
      <View style={styles.filters}>
        {FILTERS.map((item) => (
          <Pressable
            key={item.label}
            style={[styles.filter, filter === item.value && styles.filterActive]}
            onPress={() => setFilter(item.value)}
          >
            <Text style={[styles.filterText, filter === item.value && styles.filterTextActive]}>
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {error ? <Text style={ui.error}>{error}</Text> : null}
      {loading && orders.length === 0 ? <ActivityIndicator color={colors.primary} /> : null}

      {orders.map((order) => (
        <Pressable
          style={ui.card}
          key={order.dbId}
          onPress={() => router.push(`/order-detail?id=${order.id}`)}
        >
          <View style={styles.head}>
            <View style={{ flex: 1 }}>
              <Text style={styles.orderId}>{order.id}</Text>
              <Text style={ui.hint}>{dateLabel(order.createdAt)}</Text>
            </View>
            <StatusPill status={order.status} />
          </View>
          <View style={styles.meta}>
            <Feather name="user" size={14} color={colors.muted} />
            <Text style={styles.metaText}>{order.customer.name || '-'}</Text>
          </View>
          <View style={styles.meta}>
            <Feather name="truck" size={14} color={colors.muted} />
            <Text style={styles.metaText}>
              {order.courier} · {order.resi}
            </Text>
          </View>
          <View style={styles.foot}>
            <Text style={styles.total}>{rupiah(order.total)}</Text>
            <View style={styles.detailLink}>
              <Text style={styles.detailText}>Detail</Text>
              <Feather name="chevron-right" size={16} color={colors.primary} />
            </View>
          </View>
        </Pressable>
      ))}

      {!loading && orders.length === 0 ? (
        <View style={ui.card}>
          <Text style={ui.subtitle}>Belum ada pesanan yang cocok.</Text>
        </View>
      ) : null}
    </Screen>
  )
}

const styles = StyleSheet.create({
  filters: {
    flexDirection: 'row',
    gap: 8,
  },
  filter: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.muted,
  },
  filterTextActive: {
    color: '#ffffff',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  orderId: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.ink,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  metaText: {
    flex: 1,
    fontSize: 13,
    color: colors.muted,
  },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
  },
  total: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.primaryDark,
  },
  detailLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 13,
  },
})
