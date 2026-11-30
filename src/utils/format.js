export const formatPrice = (value) =>
  `Rp${new Intl.NumberFormat('id-ID').format(value || 0)}`

export const formatDate = (value) =>
  new Date(value).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

export const makeOrderId = () =>
  `PT${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 90 + 10)}`

export const makeResi = (courier) => {
  const prefix = courier.split(' ')[0].replace(/[^A-Z]/gi, '').toUpperCase().slice(0, 3) || 'JNE'
  const digits = Array.from({ length: 10 }, () => Math.floor(Math.random() * 10)).join('')
  return `${prefix}${digits}`
}
