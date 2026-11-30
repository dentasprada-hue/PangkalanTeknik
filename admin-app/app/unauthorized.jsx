import { ActivityIndicator, Pressable, Text, View } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useAuth } from '../src/context/AuthContext.jsx'
import { colors, ui } from '../src/lib/theme.js'

export default function UnauthorizedScreen() {
  const { user, profile, signOut, error } = useAuth()

  return (
    <View style={[ui.screen, { justifyContent: 'center', padding: 24 }]}>
      <View style={ui.card}>
        <Feather name="lock" size={38} color={colors.primary} />
        <Text style={[ui.title, { marginTop: 12 }]}>Akses Admin Diperlukan</Text>
        <Text style={ui.subtitle}>
          Akun {user?.email || 'ini'} belum terdaftar sebagai admin. Minta pemilik toko menambahkan
          email ini ke tabel admin_users.
        </Text>
        <Text style={ui.hint}>Nama profil: {profile?.full_name || '-'}</Text>
        {error ? <Text style={ui.error}>{error}</Text> : null}
        <Pressable style={ui.button} onPress={signOut}>
          <Text style={ui.buttonText}>Keluar</Text>
        </Pressable>
        {!user ? <ActivityIndicator color={colors.primary} /> : null}
      </View>
    </View>
  )
}
