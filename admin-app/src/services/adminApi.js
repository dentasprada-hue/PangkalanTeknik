import * as FileSystem from 'expo-file-system'
import { decode } from 'base64-arraybuffer'
import { supabase } from '../lib/supabase.js'
import { clampStatus, STATUS_CODES, statusLabel } from '../lib/status.js'

const PRODUCT_SELECT = '*'
const ORDER_SELECT = '*, order_items(*)'

const parseSpecs = (text) =>
  String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

const toAdminOrder = (row) => {
  const snapshot = row.customer_snapshot || {}
  return {
    id: row.order_number,
    dbId: row.id,
    resi: row.resi,
    courier: row.courier,
    payment: row.payment,
    createdAt: row.created_at,
    subtotal: Number(row.subtotal || 0),
    shipping: Number(row.shipping || 0),
    total: Number(row.total || 0),
    status: clampStatus(row.status),
    stageOffset: Number(row.stage_offset || 0),
    trackingProvider: row.tracking_provider || '',
    trackingHistory: Array.isArray(row.tracking_history) ? row.tracking_history : [],
    trackingSyncedAt: row.tracking_synced_at || null,
    customer: {
      name: snapshot.name || '',
      phone: snapshot.phone || '',
      address: snapshot.address || '',
      addressDetail: snapshot.address_detail || '',
      city: snapshot.city || '',
      province: snapshot.province || '',
      postalCode: snapshot.postal_code || '',
      note: snapshot.note || '',
    },
    items: (row.order_items || []).map((item) => ({
      id: item.product_id ?? item.id,
      name: item.name || '',
      price: Number(item.price || 0),
      qty: Number(item.qty || 0),
      image: item.image || '',
    })),
  }
}

export async function getDashboardStats() {
  const [productsResult, ordersResult] = await Promise.all([
    supabase.from('products').select('id, price, stock, is_active'),
    supabase.from('orders').select('id, total, status, created_at'),
  ])
  if (productsResult.error) throw productsResult.error
  if (ordersResult.error) throw ordersResult.error

  const products = productsResult.data || []
  const orders = ordersResult.data || []

  return {
    products: products.length,
    activeProducts: products.filter((item) => item.is_active).length,
    lowStock: products.filter((item) => Number(item.stock) <= 5).length,
    orders: orders.length,
    inProgress: orders.filter((item) => clampStatus(item.status) < 4).length,
    revenue: orders.reduce((sum, item) => sum + Number(item.total || 0), 0),
  }
}

export async function listProducts(search = '') {
  const { data, error } = await supabase.from('products').select(PRODUCT_SELECT).order('id')
  if (error) throw error
  const term = String(search || '').trim().toLowerCase()
  const rows = data || []
  if (!term) return rows
  return rows.filter((item) =>
    [item.name, item.category, item.badge, item.location]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(term)),
  )
}

export async function getProduct(id) {
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('id', Number(id))
    .maybeSingle()
  if (error) throw error
  return data || null
}

async function nextProductId() {
  const { data, error } = await supabase
    .from('products')
    .select('id')
    .order('id', { ascending: false })
    .limit(1)
  if (error) throw error
  return (Number(data?.[0]?.id) || 0) + 1
}

export async function saveProduct(form) {
  const payload = {
    name: String(form.name || '').trim(),
    category: String(form.category || '').trim(),
    price: Number(form.price) || 0,
    old_price: form.oldPrice === '' || form.oldPrice == null ? null : Number(form.oldPrice) || null,
    sold: Number(form.sold) || 0,
    rating: Number(form.rating) || 0,
    stock: Number(form.stock) || 0,
    location: String(form.location || 'Jakarta Pusat').trim(),
    image: String(form.image || '').trim(),
    image_url: String(form.imageUrl || '').trim(),
    is_active: Boolean(form.isActive),
    badge: String(form.badge || '').trim() || null,
    description: String(form.description || '').trim(),
    specs: parseSpecs(form.specsText),
    updated_at: new Date().toISOString(),
  }
  if (!payload.name || !payload.category) throw new Error('Nama dan kategori produk wajib diisi.')

  if (form.id) {
    const { data, error } = await supabase
      .from('products')
      .update(payload)
      .eq('id', Number(form.id))
      .select(PRODUCT_SELECT)
      .single()
    if (error) throw error
    return data
  }

  payload.id = await nextProductId()
  const { data, error } = await supabase.from('products').insert(payload).select(PRODUCT_SELECT).single()
  if (error) throw error
  return data
}

export async function toggleProductActive(product) {
  const { data, error } = await supabase
    .from('products')
    .update({ is_active: !product.is_active, updated_at: new Date().toISOString() })
    .eq('id', product.id)
    .select(PRODUCT_SELECT)
    .single()
  if (error) throw error
  return data
}

export async function deleteProduct(product) {
  const { error } = await supabase.from('products').delete().eq('id', product.id)
  if (error) throw error

  const marker = '/product-images/'
  const url = String(product.image_url || product.imageUrl || '')
  const index = url.indexOf(marker)
  if (index >= 0) {
    const path = decodeURIComponent(url.slice(index + marker.length).split('?')[0])
    if (path) await supabase.storage.from('product-images').remove([path])
  }
}

export async function uploadProductImage(uri, userId) {
  const cleanUri = String(uri || '')
  const rawExt = cleanUri.split('?')[0].split('.').pop()?.toLowerCase() || 'jpg'
  const ext = ['jpg', 'jpeg', 'png', 'webp', 'heic'].includes(rawExt) ? rawExt : 'jpg'
  const encoding = FileSystem.EncodingType?.Base64 || 'base64'
  const base64 = await FileSystem.readAsStringAsync(cleanUri, { encoding })
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
  const contentType = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`

  const { error } = await supabase.storage
    .from('product-images')
    .upload(path, decode(base64), { contentType, upsert: false })
  if (error) throw error

  const { data } = supabase.storage.from('product-images').getPublicUrl(path)
  return data.publicUrl
}

export async function listOrders(search = '') {
  const { data, error } = await supabase
    .from('orders')
    .select(ORDER_SELECT)
    .order('created_at', { ascending: false })
  if (error) throw error

  const term = String(search || '').trim().toLowerCase()
  const rows = (data || []).map(toAdminOrder)
  if (!term) return rows
  return rows.filter((order) =>
    [
      order.id,
      order.resi,
      order.courier,
      order.customer.name,
      order.customer.phone,
      order.customer.city,
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(term)),
  )
}

export async function getOrderById(value) {
  const key = String(value || '')
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key)
  const { data, error } = await supabase
    .from('orders')
    .select(ORDER_SELECT)
    .eq(isUuid ? 'id' : 'order_number', key)
    .maybeSingle()
  if (error) throw error
  return data ? toAdminOrder(data) : null
}

const adminHistory = (history, status) => [
  ...(Array.isArray(history) ? history : []),
  {
    code: STATUS_CODES[status],
    label: statusLabel(status),
    description: `Status diperbarui menjadi ${statusLabel(status)} oleh admin.`,
    location: 'Pangkalan Teknik, Jakarta Pusat',
    time: new Date().toISOString(),
    source: 'admin',
  },
]

export async function updateOrderStatus({ order, status, resi, courier }) {
  const nextStatus = clampStatus(status)
  const payload = {
    status: nextStatus,
    resi: String(resi || order.resi || '').trim() || order.resi,
    courier: String(courier || order.courier || '').trim() || order.courier,
    tracking_provider: 'manual',
    tracking_synced_at: new Date().toISOString(),
    tracking_history: adminHistory(order.trackingHistory, nextStatus),
  }
  const { data, error } = await supabase
    .from('orders')
    .update(payload)
    .eq('id', order.dbId)
    .select(ORDER_SELECT)
    .single()
  if (error) throw error
  return toAdminOrder(data)
}

export async function applyTrackingSync(order, sync) {
  if (!sync?.ok) return order
  const nextStatus = clampStatus(sync.status)
  const payload = {
    status: nextStatus,
    tracking_provider: sync.provider || 'ekspedisi',
    tracking_synced_at: new Date().toISOString(),
    tracking_history: sync.history?.length ? sync.history : adminHistory(order.trackingHistory, nextStatus),
  }
  if (sync.resi) payload.resi = String(sync.resi).trim()
  if (sync.courier) payload.courier = String(sync.courier).trim()

  const { data, error } = await supabase
    .from('orders')
    .update(payload)
    .eq('id', order.dbId)
    .select(ORDER_SELECT)
    .single()
  if (error) throw error
  return toAdminOrder(data)
}
