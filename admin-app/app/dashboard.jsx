import { useCallback, useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { useFocusEffect, usePathname, useRouter } from 'expo-router'
import Icon from '../src/components/Icon.jsx'
import Screen from '../src/components/Screen.jsx'
import { useAuth } from '../src/context/AuthContext.jsx'
import { rupiah } from '../src/lib/format.js'
import { colors, ui } from '../src/lib/theme.js'
import { getDashboardStats } from '../src/services/adminApi.js'

const QUICK_ACTIONS = [
  {
    icon: 'plus-circle',
    title: 'Tambah produk',
    note: 'Foto, harga, dan stok',
    route: '/product-form',
  },
  {
    icon: 'list',
    title: 'Kelola produk',
    note: 'Ubah harga & status aktif',
    route: '/products',
  },
  {
    icon: 'truck',
    title: 'Kelola pesanan',
    note: 'Resi dan status pengiriman',
    route: '/orders',
  },
  {
    icon: 'user',
    title: 'Akun admin',
    note: 'Profil dan keluar akun',
    route: '/account',
  },
]

const NAV_ITEMS = [
  { icon: 'grid', label: 'Beranda', route: '/dashboard' },
  { icon: 'box', label: 'Produk', route: '/products' },
  { icon: 'truck', label: 'Pesanan', route: '/orders' },
  { icon: 'user', label: 'Akun', route: '/account' },
]

export default function DashboardScreen() {
  const router = useRouter()
  const pathname = usePathname()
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
          <Icon name="user" size={20} color="#ffffff" />
        </Pressable>
      }
      footer={<BottomQuickNav pathname={pathname} />}
    >
      {loading ? <ActivityIndicator color={colors.primary} /> : null}
      {error ? <Text style={ui.error}>{error}</Text> : null}

      {stats ? (
        <>
          <View style={styles.hero}>
            <View style={styles.heroTop}>
              <View style={styles.heroIcon}>
                <Icon name="tool" size={24} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.heroTitle}>Pangkalan Teknik</Text>
                <Text style={styles.heroNote}>Kelola katalog dan pesanan dari HP</Text>
              </View>
              <View style={styles.liveBadge}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>Aktif</Text>
              </View>
            </View>
          </View>

          <View style={styles.statGrid}>
            <StatCard label="Produk" value={stats.products} note={`${stats.activeProducts} aktif`} icon="box" />
            <StatCard label="Pesanan" value={stats.orders} note={`${stats.inProgress} berjalan`} icon="package" />
            <StatCard label="Stok menipis" value={stats.lowStock} note="Stok ≤ 5" icon="alert-triangle" />
            <StatCard label="Omzet" value={rupiah(stats.revenue)} note="Semua pesanan" icon="trending-up" />
          </View>

          <View>
            <Text style={styles.cardTitle}>Aksi Cepat</Text>
            <Text style={ui.hint}>Paling sering dipakai sehari-hari</Text>
          </View>

          <View style={styles.quickGrid}>
            {QUICK_ACTIONS.map((item) => (
              <QuickTile key={item.route} {...item} onPress={() => router.push(item.route)} />
            ))}
          </View>

          <View style={styles.infoBox}>
            <Icon name="info" size={16} color={colors.primaryDark} />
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
      <View style={styles.statIcon}>
        <Icon name={icon} size={18} color={colors.primary} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={ui.hint}>{note}</Text>
    </View>
  )
}

function QuickTile({ icon, title, note, onPress }) {
  return (
    <Pressable style={styles.quickTile} activeOpacity={0.85} onPress={onPress}>
      <View style={styles.quickIcon}>
        <Icon name={icon} size={20} color={colors.primary} />
      </View>
      <Text style={styles.quickTitle}>{title}</Text>
      <Text style={ui.hint}>{note}</Text>
      <View style={styles.quickArrow}>
        <Icon name="chevron-right" size={15} color={colors.primary} />
      </View>
    </Pressable>
  )
}

function BottomQuickNav({ pathname }) {
  const router = useRouter()

  return (
    <View style={styles.bottomBar}>
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.route
        return (
          <Pressable
            key={item.route}
            style={styles.navItem}
            activeOpacity={0.8}
            onPress={() => router.push(item.route)}
          >
            <View style={[styles.navIcon, active ? styles.navIconActive : null]}>
              <Icon name={item.icon} size={18} color={active ? '#ffffff' : colors.primary} />
            </View>
            <Text style={[styles.navLabel, active ? styles.navLabelActive : null]}>{item.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  hero: {
    backgroundColor: colors.primary,
    borderRadius: 20,
    padding: 16,
    shadowColor: colors.primaryDark,
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 4,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
  },
  heroNote: {
    color: '#dbeafe',
    fontSize: 12,
    marginTop: 2,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ffffff',
  },
  liveText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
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
    borderRadius: 18,
    padding: 14,
    gap: 3,
    shadowColor: colors.ink,
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  statIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 23,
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
    marginBottom: 2,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickTile: {
    width: '47%',
    minHeight: 124,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 14,
    gap: 6,
    shadowColor: colors.ink,
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  quickIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  quickTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.ink,
  },
  quickArrow: {
    position: 'absolute',
    right: 12,
    top: 16,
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
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
    paddingBottom: 10,
    shadowColor: colors.ink,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  navIcon: {
    width: 36,
    height: 32,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIconActive: {
    backgroundColor: colors.primary,
  },
  navLabel: {
    fontSize: 11,
    color: colors.muted,
  },
  navLabelActive: {
    color: colors.primary,
    fontWeight: '800',
  },
})
