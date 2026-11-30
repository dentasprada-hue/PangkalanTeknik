/** Profil dianggap lengkap sebelum user boleh checkout. */
export function isProfileComplete(profile) {
  if (!profile) return false
  const phoneDigits = String(profile.phone || '').replace(/\D/g, '').length
  return Boolean(
    String(profile.full_name || '').trim() &&
      phoneDigits >= 9 &&
      String(profile.address || '').trim() &&
      String(profile.city || '').trim(),
  )
}

export const emptyProfileForm = {
  fullName: '',
  phone: '',
  address: '',
  city: '',
  province: '',
  postalCode: '',
  label: 'Rumah',
}

export function profileToForm(profile) {
  if (!profile) return emptyProfileForm
  return {
    fullName: profile.full_name || '',
    phone: profile.phone || '',
    address: profile.address || '',
    city: profile.city || '',
    province: profile.province || '',
    postalCode: profile.postal_code || '',
    label: profile.label || 'Rumah',
  }
}
