import { useState } from 'react'
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native'
import { Feather } from '@expo/vector-icons'
import Screen from '../src/components/Screen.jsx'
import { useAuth } from '../src/context/AuthContext.jsx'
import { colors, ui } from '../src/lib/theme.js'

export default function AccountScreen() {
  const { user, profile, isAdmin, signOut } = useAuth()
  const [loading, setLoading] = useState(false)

  const logout = () => {
    Alert.alert('Keluar?', 'Sesi admin akan diakhiri di perangkat ini.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: async () => {
          setLoading(true)
          try {
            await signOut()
          } catch (err) {
            Alert.alert('Gagal', err.message || 'Gagal keluar.')
          } finally {
            setLoading(false)
          }
        },
      },
    ])
  }

  return (
    <Screen title="Akun Admin" subtitle="Informasi akun yang sedang digunakan.">
      <View style={ui.card}>
        <View style={styles.avatar}>
          <Feather name="user" size={28} color="#ffffff" />
        </View>
        <Info label="Nama" value={profile?.full_name || '-'} />
        <Info label="Email" value={user?.email || '-'} />
        <Info label="Telepon" value={profile?.phone || '-'} />
        <Info label="Akses" value={isAdmin ? 'Admin' : 'Bukan admin'} />
      </View>

      <View style={[ui.card, { gap: 8 }]}>
        <Text style={styles.section}>Catatan Keamanan</Text>
        <Text style={ui.subtitle}>
          Kunci publishable Supabase dipakai di APK. Kunci secret dan kredensial ekspedisi tidak
          pernah disimpan di aplikasi.
        </Text>
      </View>

      <Pressable style={[ui.button, styles.logout, loading && ui.buttonDisabled]} onPress={logout} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={ui.buttonText}>Keluar</Text>
        )}
      </Pressable>
    </Screen>
  )
}

function Info({ label, value }) {
  return (
    <View style={styles.info}>
      <Text style={ui.hint}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  )
}

const styles = {
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  info: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 9,
    paddingBottom: 3,
  },
  value: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '700',
  },
  section: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.ink,
  },
  logout: {
    backgroundColor: colors.danger,
  },
}
