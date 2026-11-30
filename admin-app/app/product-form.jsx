import { useCallback, useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native'
import { Feather } from '@expo/vector-icons'
import * as ImagePicker from 'expo-image-picker'
import { useLocalSearchParams, useRouter } from 'expo-router'
import Field from '../src/components/Field.jsx'
import Screen from '../src/components/Screen.jsx'
import { useAuth } from '../src/context/AuthContext.jsx'
import { colors, ui } from '../src/lib/theme.js'
import { getProduct, saveProduct, uploadProductImage } from '../src/services/adminApi.js'

const CATEGORIES = ['Eksterior', 'Interior', 'Kelistrikan', 'Mesin', 'Lainnya']

const emptyForm = {
  id: null,
  name: '',
  category: 'Eksterior',
  price: '',
  oldPrice: '',
  stock: '',
  sold: '0',
  rating: '0',
  location: 'Jakarta Pusat',
  image: '',
  imageUrl: '',
  isActive: true,
  badge: '',
  description: '',
  specsText: '',
}

export default function ProductFormScreen() {
  const router = useRouter()
  const params = useLocalSearchParams()
  const id = params.id ? Number(params.id) : null
  const { user } = useAuth()
  const [form, setForm] = useState(emptyForm)
  const [pickedUri, setPickedUri] = useState('')
  const [loading, setLoading] = useState(Boolean(id))
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    if (!id) {
      setForm(emptyForm)
      setLoading(false)
      return () => {
        active = false
      }
    }

    setLoading(true)
    getProduct(id)
      .then((row) => {
        if (!active) return
        if (!row) {
          setError('Produk tidak ditemukan.')
          return
        }
        setForm({
          id: row.id,
          name: row.name || '',
          category: row.category || 'Eksterior',
          price: String(row.price ?? ''),
          oldPrice: row.old_price == null ? '' : String(row.old_price),
          stock: String(row.stock ?? ''),
          sold: String(row.sold ?? 0),
          rating: String(row.rating ?? 0),
          location: row.location || 'Jakarta Pusat',
          image: row.image || '',
          imageUrl: row.image_url || '',
          isActive: row.is_active ?? true,
          badge: row.badge || '',
          description: row.description || '',
          specsText: (Array.isArray(row.specs) ? row.specs : []).join('\n'),
        })
      })
      .catch((err) => {
        if (active) setError(err.message || 'Gagal memuat produk.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  const set = useCallback((key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
  }, [])

  const pickImage = async () => {
    setError('')
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!permission.granted) {
      Alert.alert('Izin ditolak', 'Aktifkan akses galeri untuk memilih foto produk.')
      return
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    })
    if (result.canceled || !result.assets?.[0]) return

    const uri = result.assets[0].uri
    setPickedUri(uri)
    setUploading(true)
    try {
      const url = await uploadProductImage(uri, user?.id)
      set('imageUrl', url)
      Alert.alert('Foto siap', 'Foto berhasil diunggah. Jangan lupa simpan produk.')
    } catch (err) {
      setError(err.message || 'Gagal mengunggah foto.')
    } finally {
      setUploading(false)
    }
  }

  const submit = async () => {
    setError('')
    if (!String(form.name).trim() || !String(form.category).trim()) {
      setError('Nama dan kategori produk wajib diisi.')
      return
    }
    setSaving(true)
    try {
      await saveProduct(form)
      Alert.alert('Tersimpan', 'Produk berhasil disimpan.', [
        { text: 'OK', onPress: () => router.replace('/products') },
      ])
    } catch (err) {
      setError(err.message || 'Produk gagal disimpan.')
    } finally {
      setSaving(false)
    }
  }

  const preview = form.imageUrl || pickedUri

  return (
    <Screen
      title={id ? 'Edit Produk' : 'Tambah Produk'}
      subtitle="Perubahan langsung tampil di website pelanggan."
    >
      {loading ? <ActivityIndicator color={colors.primary} /> : null}
      {error ? <Text style={ui.error}>{error}</Text> : null}

      <View style={ui.card}>
        <Text style={ui.label}>Foto Produk</Text>
        <View style={styles.previewRow}>
          {preview ? (
            <Image source={{ uri: preview }} style={styles.preview} />
          ) : (
            <View style={[styles.preview, styles.previewPlaceholder]}>
              <Feather name="image" size={28} color={colors.primary} />
            </View>
          )}
          <View style={{ flex: 1, gap: 8 }}>
            <Pressable style={ui.ghostButton} onPress={pickImage} disabled={uploading}>
              <Text style={ui.ghostButtonText}>
                {uploading ? 'Mengunggah...' : 'Pilih dari Galeri'}
              </Text>
            </Pressable>
            {preview ? (
              <Pressable style={ui.ghostButton} onPress={() => set('imageUrl', '')}>
                <Text style={ui.ghostButtonText}>Hapus Foto</Text>
              </Pressable>
            ) : null}
            <Text style={ui.hint}>JPG/PNG/WebP maks. 5 MB, disimpan di Supabase Storage.</Text>
          </View>
        </View>
        {uploading ? <ActivityIndicator color={colors.primary} /> : null}
      </View>

      <View style={ui.card}>
        <Field label="Nama Produk" value={form.name} onChangeText={(text) => set('name', text)} />
        <Field label="Kategori" value={form.category} onChangeText={(text) => set('category', text)} />
        <View style={styles.chips}>
          {CATEGORIES.map((category) => (
            <Pressable
              key={category}
              style={[styles.chip, form.category === category && styles.chipActive]}
              onPress={() => set('category', category)}
            >
              <Text style={[styles.chipText, form.category === category && styles.chipTextActive]}>
                {category}
              </Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.twoColumns}>
          <Field
            containerStyle={{ flex: 1 }}
            label="Harga"
            keyboardType="numeric"
            value={form.price}
            onChangeText={(text) => set('price', text)}
          />
          <Field
            containerStyle={{ flex: 1 }}
            label="Harga Lama"
            keyboardType="numeric"
            value={form.oldPrice}
            onChangeText={(text) => set('oldPrice', text)}
            hint="Kosongkan jika tidak ada"
          />
        </View>
        <View style={styles.twoColumns}>
          <Field
            containerStyle={{ flex: 1 }}
            label="Stok"
            keyboardType="numeric"
            value={form.stock}
            onChangeText={(text) => set('stock', text)}
          />
          <Field
            containerStyle={{ flex: 1 }}
            label="Terjual"
            keyboardType="numeric"
            value={form.sold}
            onChangeText={(text) => set('sold', text)}
          />
        </View>
        <View style={styles.twoColumns}>
          <Field
            containerStyle={{ flex: 1 }}
            label="Rating"
            keyboardType="decimal-pad"
            value={form.rating}
            onChangeText={(text) => set('rating', text)}
          />
          <Field
            containerStyle={{ flex: 1 }}
            label="Lokasi"
            value={form.location}
            onChangeText={(text) => set('location', text)}
          />
        </View>
        <Field label="Badge" value={form.badge} onChangeText={(text) => set('badge', text)} hint="Contoh: Terlaris, Promo, Baru" />
        <Field
          label="Deskripsi"
          multiline
          value={form.description}
          onChangeText={(text) => set('description', text)}
        />
        <Field
          label="Spesifikasi"
          multiline
          value={form.specsText}
          onChangeText={(text) => set('specsText', text)}
          hint="Satu baris untuk tiap spesifikasi"
        />
        <Field
          label="URL Foto (opsional)"
          value={form.imageUrl}
          onChangeText={(text) => set('imageUrl', text)}
          autoCapitalize="none"
          hint="Bisa isi URL gambar manual tanpa upload"
        />
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={ui.label}>Tampilkan di Website</Text>
            <Text style={ui.hint}>Nonaktifkan untuk menyembunyikan sementara.</Text>
          </View>
          <Switch
            value={Boolean(form.isActive)}
            onValueChange={(value) => set('isActive', value)}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#ffffff"
          />
        </View>
      </View>

      <Pressable
        style={[ui.button, (saving || uploading) && ui.buttonDisabled]}
        onPress={submit}
        disabled={saving || uploading}
      >
        {saving ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={ui.buttonText}>Simpan Produk</Text>
        )}
      </Pressable>
    </Screen>
  )
}

const styles = StyleSheet.create({
  previewRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  preview: {
    width: 96,
    height: 96,
    borderRadius: 14,
    backgroundColor: colors.background,
  },
  previewPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#ffffff',
  },
  twoColumns: {
    flexDirection: 'row',
    gap: 12,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingTop: 4,
  },
})
