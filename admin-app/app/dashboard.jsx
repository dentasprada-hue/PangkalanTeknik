import { useCallback, useState } from 'react'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useFocusEffect, useRouter } from 'expo-router'
import Screen from '../src/components/Screen.jsx'
import { useAuth } from '../src/context/AuthContext.jsx'
import { rupiah } from '../src/lib/format.js'
import { colors, ui } from '../src/lib/theme.js'
import { getDashboardStats } from '../src/services/adminApi.js'

export default function DashboardScreen() {
  const router = useRouter()
  const { user, profile } = useAuth()
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setStats(await getDashboardStats())
    } catch (err) {
      setError(err.message || 'Gagal memuat ringkasan.')
    } finally {
      setLoading(false)
    }
  }, [])

  useFocusEffect(
    useCallback(() => {
      load()
    }, [load]),
  )

  return (
    <Screen
      title="Dashboard"
      subtitle={`Halo, ${profile?.full_name || user?.email || 'Admin'}. Kelola toko dari sini.`}
      action={
        <Pressable style={styles.iconButton} onPress={() => router.push('/account')}>
          <Feather name="user" size={20} color="#ffffff" />
        </Pressable>
      }
    >
      {loading ? <ActivityIndicator color={colors.primary} /> : null}
      {error ? <Text style={ui.error}>{error}</Text> : null}

      {stats ? (
        <>
          <View style={styles.statGrid}>
            <StatCard label="Produk" value={stats.products} note={`${stats.activeProducts} aktif`} icon="box" />
            <StatCard label="Pesanan" value={stats.orders} note={`${stats.inProgress} berjalan`} icon="package" />
            <StatCard label="Stok menipis" value={stats.lowStock} note="Stok ≤ 5" icon="alert-triangle" />
            <StatCard label="Omzet" value={rupiah(stats.revenue)} note="Semua pesanan" icon="trending-up" />
          </View>

          <View style={ui.card}>
            <Text style={styles.cardTitle}>Aksi Cepat</Text>
            <MenuRow
              icon="plus-circle"
              title="Tambah produk"
              note="Harga, stok, dan foto produk"
              onPress={() => router.push('/product-form')}
            />
            <MenuRow
              icon="list"
              title="Kelola produk"
              note="Ubah harga, stok, aktif/nonaktif"
              onPress={() => router.push('/products')}
            />
            <MenuRow
              icon="truck"
              title="Kelola pesanan"
              note="Update resi dan status pengiriman"
              onPress={() => router.push('/orders')}
            />
          </View>

          <View style={styles.infoBox}>
            <Feather name="info" size={16} color={colors.primaryDark} />
            <Text style={styles.infoText}>
              Status pesanan dari APK langsung tampil di website pelanggan. Belum ada API ekspedisi,
              jadi update dilakukan manual dengan fallback otomatis.
            </Text>
          </View>
        </>
      ) : null}
    </Screen>
  )
}

function StatCard({ label, value, note, icon }) {
  return (
    <View style={styles.statCard}>
      <Feather name={icon} size={18} color={colors.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={ui.hint}>{note}</Text>
    </View>
  )
}

function MenuRow({ icon, title, note, onPress }) {
  return (
    <Pressable style={styles.menuRow} onPress={onPress}>
      <View style={styles.menuIcon}>
        <Feather name={icon} size={18} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={ui.hint}>{note}</Text>
      </View>
      <Feather name="chevron-right" size={18} color={colors.muted} />
    </Pressable>
  )
}

const styles = {
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    width: '47%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
    gap: 3,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.ink,
    marginTop: 6,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.ink,
    marginBottom: 6,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
  },
  infoBox: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: colors.primarySoft,
    borderRadius: 14,
    padding: 12,
  },
  infoText: {
    flex: 1,
    color: colors.primaryDark,
    fontSize: 12,
    lineHeight: 18,
  },
}
