export const rupiah = (value) => {
  const number = Number(value)
  return `Rp${Number.isFinite(number) ? Math.round(number).toLocaleString('id-ID') : '0'}`
}

export const dateLabel = (value) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const fullAddress = (customer = {}) =>
  [customer.address, customer.addressDetail, customer.city, customer.province, customer.postalCode]
    .filter(Boolean)
    .join(', ')
