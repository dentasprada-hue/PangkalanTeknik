import { useEffect, useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { Redirect, Stack, usePathname } from 'expo-router'
import * as Font from 'expo-font'
import { StatusBar } from 'expo-status-bar'
import { AuthProvider, useAuth } from '../src/context/AuthContext.jsx'
import { colors } from '../src/lib/theme.js'

const ADMIN_ROUTES = [
  '/dashboard',
  '/products',
  '/product-form',
  '/orders',
  '/order-detail',
  '/account',
]

function RootNavigator() {
  const { session, isAdmin, ready, error, forceLogin } = useAuth()
  const pathname = usePathname()

  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={styles.loadingText}>Memuat akses admin...</Text>
        {error ? <Text style={styles.loadingError}>{error}</Text> : null}
        <Pressable style={styles.skipButton} onPress={forceLogin}>
          <Text style={styles.skipText}>Buka halaman login</Text>
        </Pressable>
      </View>
    )
  }

  if (!session && pathname !== '/login') return <Redirect href="/login" />
  if (session && !isAdmin && pathname !== '/unauthorized') return <Redirect href="/unauthorized" />
  if (session && isAdmin && (pathname === '/' || pathname === '/login' || pathname === '/unauthorized')) {
    return <Redirect href="/dashboard" />
  }
  if (session && isAdmin && !ADMIN_ROUTES.includes(pathname)) return <Redirect href="/dashboard" />

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="unauthorized" options={{ title: 'Akses Ditolak' }} />
        <Stack.Screen name="dashboard" options={{ title: 'Dashboard' }} />
        <Stack.Screen name="products" options={{ title: 'Produk' }} />
        <Stack.Screen name="product-form" options={{ title: 'Form Produk' }} />
        <Stack.Screen name="orders" options={{ title: 'Pesanan' }} />
        <Stack.Screen name="order-detail" options={{ title: 'Detail Pesanan' }} />
        <Stack.Screen name="account" options={{ title: 'Akun' }} />
      </Stack>
    </>
  )
}

export default function RootLayout() {
  const [fontReady, setFontReady] = useState(false)

  useEffect(() => {
    // Muat font dari aset lokal proyek, bukan dari node_modules.
    // @expo/vector-icons lalu melihat Feather sebagai "loaded" dan tidak
    // mencoba memuat ulang aset yang sering kosong di Expo Go.
    Font.loadAsync({ feather: require('../assets/fonts/Feather.ttf') })
      .catch(() => {})
      .finally(() => setFontReady(true))
  }, [])

  if (!fontReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    )
  }

  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  )
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: colors.background,
  },
  loadingText: {
    color: colors.muted,
    fontSize: 14,
  },
  loadingError: {
    color: colors.danger,
    fontSize: 12,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  skipButton: {
    marginTop: 8,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
  },
  skipText: {
    color: colors.primaryDark,
    fontSize: 13,
    fontWeight: '700',
  },
})
