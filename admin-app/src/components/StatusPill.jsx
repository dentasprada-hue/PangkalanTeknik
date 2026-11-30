import { StyleSheet, Text, View } from 'react-native'
import { colors } from '../lib/theme.js'
import { statusLabel } from '../lib/status.js'

export default function StatusPill({ status }) {
  const value = Number(status) || 0
  return (
    <View style={[styles.pill, value >= 4 ? styles.done : null]}>
      <Text style={[styles.text, value >= 4 ? styles.doneText : null]}>{statusLabel(value)}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  pill: {
    backgroundColor: colors.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  text: {
    color: colors.primaryDark,
    fontSize: 11,
    fontWeight: '700',
  },
  done: {
    backgroundColor: '#dcfce7',
  },
  doneText: {
    color: colors.success,
  },
})
