import { supabase } from '../lib/supabase.js'
import { makeOrderId, makeResi } from '../utils/format.js'

const toProduct = (row) => ({
  id: row.id,
  name: row.name,
  category: row.category,
  price: Number(row.price),
  oldPrice: row.old_price == null ? null : Number(row.old_price),
  sold: row.sold,
  rating: Number(row.rating),
  stock: row.stock,
  location: row.location,
  image: row.image,
  imageUrl: row.image_url || '',
  isActive: row.is_active ?? true,
  badge: row.badge,
  description: row.description,
  specs: Array.isArray(row.specs) ? row.specs : [],
})

const toOrder = (row) => {
  const snapshot = row.customer_snapshot || {}
  return {
    id: row.order_number,
    dbId: row.id,
    resi: row.resi,
    createdAt: row.created_at,
    courier: row.courier,
    payment: row.payment,
    subtotal: Number(row.subtotal),
    shipping: Number(row.shipping),
    total: Number(row.total),
    customer: {
      name: snapshot.name || '',
      phone: snapshot.phone || '',
      address: snapshot.address || '',
      addressDetail: snapshot.address_detail || '',
      city: snapshot.city || '',
      province: snapshot.province || '',
      postalCode: snapshot.postal_code || '',
      label: snapshot.label || 'Rumah',
      note: snapshot.note || '',
      courier: row.courier,
      payment: row.payment,
      shipping: Number(row.shipping),
      total: Number(row.total),
    },
    items: (row.order_items || []).map((item) => ({
      id: item.product_id ?? item.id,
      name: item.name,
      price: Number(item.price),
      qty: item.qty,
      image: item.image || '',
    })),
    status: Number(row.status || 0),
    stageOffset: row.stage_offset || 0,
    trackingProvider: row.tracking_provider || '',
    trackingHistory: Array.isArray(row.tracking_history) ? row.tracking_history : [],
    trackingSyncedAt: row.tracking_synced_at || null,
    hasManualStatus: Boolean(row.tracking_synced_at),
  }
}

export async function getProducts() {
  const { data, error } = await supabase.from('products').select('*').order('id')
  if (error) throw error
  return (data || []).map(toProduct)
}

export async function getProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function saveProfile(userId, form) {
  const payload = {
    id: userId,
    full_name: String(form.fullName || '').trim(),
    phone: String(form.phone || '').trim(),
    address: String(form.address || '').trim(),
    address_detail: String(form.addressDetail || '').trim(),
    latitude: form.latitude === '' || form.latitude == null ? null : Number(form.latitude),
    longitude: form.longitude === '' || form.longitude == null ? null : Number(form.longitude),
    city: String(form.city || '').trim(),
    province: String(form.province || '').trim(),
    postal_code: String(form.postalCode || '').trim(),
    label: form.label || 'Rumah',
    updated_at: new Date().toISOString(),
  }
  const { data, error } = await supabase.from('profiles').upsert(payload).select().single()
  if (error) throw error
  return data
}

export async function getOrders(userId) {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data || []).map(toOrder)
}

export async function createOrder({ userId, profile, lines, subtotal, shipping, courier, payment, note }) {
  const { data: orderRow, error: orderError } = await supabase
    .from('orders')
    .insert({
      user_id: userId,
      order_number: makeOrderId(),
      resi: makeResi(courier),
      courier,
      payment,
      subtotal,
      shipping,
      total: subtotal + shipping,
      status: 0,
      stage_offset: 0,
      customer_snapshot: {
        name: profile.full_name,
        phone: profile.phone,
        address: profile.address,
        address_detail: profile.address_detail || '',
        latitude: profile.latitude ?? null,
        longitude: profile.longitude ?? null,
        city: profile.city,
        province: profile.province,
        postal_code: profile.postal_code,
        label: profile.label,
        note: note || '',
      },
    })
    .select()
    .single()
  if (orderError) throw orderError

  const items = lines.map(({ id, name, price, qty, image }) => ({
    order_id: orderRow.id,
    product_id: id,
    name,
    price,
    qty,
    image: image || '',
  }))

  const { error: itemsError } = await supabase.from('order_items').insert(items)
  if (itemsError) {
    await supabase.from('orders').delete().eq('id', orderRow.id)
    throw itemsError
  }

  return toOrder({ ...orderRow, order_items: items })
}

export async function advanceOrderStage(orderId, stageOffset) {
  const { data, error } = await supabase
    .from('orders')
    .update({ stage_offset: stageOffset })
    .eq('id', orderId)
    .select('*, order_items(*)')
    .single()
  if (error) throw error
  return toOrder(data)
}
