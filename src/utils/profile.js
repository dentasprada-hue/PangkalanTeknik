/** Profil dianggap lengkap sebelum user boleh checkout. */
export function isProfileComplete(profile) {
  if (!profile) return false
  const phoneDigits = String(profile.phone || '').replace(/\D/g, '').length
  return Boolean(
    String(profile.full_name || '').trim() &&
      phoneDigits >= 9 &&
      String(profile.address || '').trim() &&
      String(profile.address_detail || '').trim() &&
      String(profile.city || '').trim(),
  )
}

/** Alamat tampilan: wilayah otomatis + detail yang tetap diisi manual. */
export function fullAddress(profile) {
  if (!profile) return ''
  return [profile.address, profile.address_detail].filter(Boolean).join(', ')
}

export const emptyProfileForm = {
  fullName: '',
  phone: '',
  address: '',
  addressDetail: '',
  city: '',
  province: '',
  postalCode: '',
  label: 'Rumah',
  latitude: '',
  longitude: '',
}

export function profileToForm(profile) {
  if (!profile) return emptyProfileForm
  return {
    fullName: profile.full_name || '',
    phone: profile.phone || '',
    address: profile.address || '',
    addressDetail: profile.address_detail || '',
    city: profile.city || '',
    province: profile.province || '',
    postalCode: profile.postal_code || '',
    label: profile.label || 'Rumah',
    latitude: profile.latitude ?? '',
    longitude: profile.longitude ?? '',
  }
}
