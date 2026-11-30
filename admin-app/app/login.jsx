import { useState } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import Field from '../src/components/Field.jsx'
import { useAuth } from '../src/context/AuthContext.jsx'
import { colors, ui } from '../src/lib/theme.js'

export default function LoginScreen() {
  const router = useRouter()
  const { signIn, error: authError } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async () => {
    setError('')
    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi.')
      return
    }
    setLoading(true)
    try {
      await signIn({ email, password })
      router.replace('/dashboard')
    } catch (err) {
      setError(err.message || 'Gagal masuk. Periksa email dan kata sandi.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <View style={styles.logo}>
            <Feather name="tool" size={30} color="#ffffff" />
          </View>
          <Text style={styles.brand}>Pangkalan Teknik</Text>
          <Text style={styles.tagline}>Aplikasi Admin</Text>
          <Text style={styles.heroNote}>Kelola produk, harga, foto, dan status pesanan dari HP.</Text>
        </View>

        <View style={[ui.card, styles.form]}>
          <Text style={styles.formTitle}>Masuk Admin</Text>
          <Text style={ui.subtitle}>Hanya akun yang sudah diberi akses admin yang bisa masuk.</Text>

          <Field
            label="Email"
            placeholder="admin@email.com"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <View>
            <Text style={ui.label}>Kata Sandi</Text>
            <View style={styles.passwordWrap}>
              <TextInput
                style={[ui.input, styles.passwordInput]}
                placeholder="Masukkan kata sandi"
                placeholderTextColor={colors.muted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <Pressable onPress={() => setShowPassword((value) => !value)} hitSlop={8}>
                <Feather name={showPassword ? 'eye-off' : 'eye'} size={20} color={colors.muted} />
              </Pressable>
            </View>
          </View>

          {error || authError ? <Text style={ui.error}>{error || authError}</Text> : null}

          <Pressable
            style={[ui.button, loading && ui.buttonDisabled]}
            onPress={submit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={ui.buttonText}>Masuk</Text>
            )}
          </Pressable>

          <Text style={ui.hint}>
            Akun admin dibuat dari Supabase AUTH, lalu diberi hak akses lewat tabel admin_users.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  container: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 56,
    backgroundColor: colors.primary,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 26,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  brand: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '800',
  },
  tagline: {
    color: '#dbeafe',
    fontSize: 15,
    fontWeight: '600',
    marginTop: 2,
  },
  heroNote: {
    color: '#eff6ff',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 19,
  },
  form: {
    backgroundColor: '#ffffff',
    gap: 14,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.ink,
  },
  passwordWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    paddingRight: 14,
  },
  passwordInput: {
    flex: 1,
    borderWidth: 0,
  },
})
