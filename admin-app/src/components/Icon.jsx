import { Feather } from '@expo/vector-icons'
import * as Font from 'expo-font'
import { Text } from 'react-native'
import { colors } from '../lib/theme.js'

// Fallback monokrom kalau font Feather gagal dimuat di Expo Go.
const fallbackGlyphs = {
  'alert-triangle': '△',
  box: '▣',
  'chevron-right': '›',
  eye: '◉',
  'eye-off': '⊘',
  grid: '▦',
  image: '▧',
  info: 'ⓘ',
  list: '☰',
  lock: '⊟',
  package: '▤',
  plus: '+',
  'plus-circle': '⊕',
  'refresh-cw': '↻',
  tool: '⚒︎',
  truck: '⇨',
  user: '◉',
  'trending-up': '↗',
}

/**
 * Ikon memakai font Feather yang sudah dimuat dari aset lokal (lihat app/_layout.jsx).
 * Kalau font tidak tersedia, tampilkan glyph biasa supaya aplikasi tetap bisa dipakai.
 */
export default function Icon({ name, size = 20, color = colors.primary, style }) {
  if (Font.isLoaded('feather')) {
    return <Feather name={name} size={size} color={color} style={style} />
  }

  return (
    <Text
      style={[
        {
          color,
          fontSize: Math.max(12, size - 2),
          lineHeight: size,
          textAlign: 'center',
        },
        style,
      ]}
    >
      {fallbackGlyphs[name] || '•'}
    </Text>
  )
}
