import { useCallback, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import Icon from '../src/components/Icon.jsx'
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router'
import Field from '../src/components/Field.jsx'
import Screen from '../src/components/Screen.jsx'
import { rupiah } from '../src/lib/format.js'
import { colors, ui } from '../src/lib/theme.js'
import { deleteProduct, listProducts, toggleProductActive } from '../src/services/adminApi.js'

export default function ProductsScreen() {
  const router = useRouter()
  const params = useLocalSearchParams()
  const lowOnly = String(params.low || '') === '1'
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setProducts(await listProducts(search))
    } catch (err) {
      setError(err.message || 'Gagal memuat produk.')
    } finally {
      setLoading(false)
    }
  }, [search])

  useFocusEffect(
    useCallback(() => {
      load()
    }, [load]),
  )

  const confirmDelete = (product) => {
    Alert.alert('Hapus produk?', `"${product.name}" akan dihapus dari katalog.`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteProduct(product)
            load()
          } catch (err) {
            Alert.alert('Gagal', err.message || 'Produk tidak bisa dihapus.')
          }
        },
      },
    ])
  }

  const toggle = async (product) => {
    try {
      await toggleProductActive(product)
      load()
    } catch (err) {
      Alert.alert('Gagal', err.message || 'Status produk tidak bisa diubah.')
    }
  }

  const visibleProducts = lowOnly
    ? products.filter((item) => Number(item.stock) <= 5)
    : products

  return (
    <Screen
      title={lowOnly ? 'Stok Menipis' : 'Produk'}
      subtitle={
        lowOnly
          ? 'Produk dengan stok 5 atau kurang.'
          : 'Ubah harga, stok, foto, dan status tampilan produk.'
      }
      action={
        <Pressable style={styles.addButton} onPress={() => router.push('/product-form')}>
          <Icon name="plus" size={17} color="#ffffff" />
          <Text style={styles.addText}>Tambah</Text>
        </Pressable>
      }
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} colors={[colors.primary]} />}
    >
      {lowOnly ? (
        <Pressable style={ui.card} onPress={() => router.push('/products')}>
          <Text style={ui.hint}>
            Menampilkan stok ≤ 5. {' '}
            <Text style={styles.linkText}>Lihat semua produk</Text>
          </Text>
        </Pressable>
      ) : null}

      <Field
        placeholder="Cari nama, kategori, atau badge..."
        value={search}
        onChangeText={setSearch}
        autoCapitalize="none"
      />
      {error ? <Text style={ui.error}>{error}</Text> : null}
      {loading && visibleProducts.length === 0 ? <ActivityIndicator color={colors.primary} /> : null}

      {visibleProducts.map((product) => (
        <View style={ui.card} key={product.id}>
          <View style={styles.row}>
            {product.image_url ? (
              <Image source={{ uri: product.image_url }} style={styles.thumb} />
            ) : (
              <View style={[styles.thumb, styles.placeholder]}>
                <Icon name="image" size={20} color={colors.primary} />
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.name} numberOfLines={2}>
                {product.name}
              </Text>
              <Text style={ui.hint}>
                {product.category} · Stok {product.stock}
              </Text>
              <Text style={styles.price}>{rupiah(product.price)}</Text>
            </View>
            <View style={[styles.dot, product.is_active ? styles.active : styles.inactive]} />
          </View>

          <View style={styles.actions}>
            <Pressable style={ui.ghostButton} onPress={() => router.push(`/product-form?id=${product.id}`)}>
              <Text style={ui.ghostButtonText}>Edit</Text>
            </Pressable>
            <Pressable style={ui.ghostButton} onPress={() => toggle(product)}>
              <Text style={ui.ghostButtonText}>{product.is_active ? 'Nonaktifkan' : 'Aktifkan'}</Text>
            </Pressable>
            <Pressable style={[ui.ghostButton, styles.delete]} onPress={() => confirmDelete(product)}>
              <Text style={[ui.ghostButtonText, styles.deleteText]}>Hapus</Text>
            </Pressable>
          </View>
        </View>
      ))}

      {!loading && visibleProducts.length === 0 ? (
        <View style={ui.card}>
          <Text style={ui.subtitle}>Tidak ada produk yang cocok.</Text>
        </View>
      ) : null}
    </Screen>
  )
}

const styles = StyleSheet.create({
  linkText: {
    color: colors.primary,
    fontWeight: '800',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  addText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: colors.background,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
  },
  price: {
    color: colors.primaryDark,
    fontWeight: '800',
    fontSize: 14,
    marginTop: 3,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  active: {
    backgroundColor: colors.success,
  },
  inactive: {
    backgroundColor: colors.muted,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  delete: {
    backgroundColor: '#fee2e2',
  },
  deleteText: {
    color: colors.danger,
  },
})
