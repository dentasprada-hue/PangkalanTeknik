import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { ui } from '../lib/theme.js'

export default function Screen({ title, subtitle, action, children, refreshControl }) {
  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={ui.content}
      refreshControl={refreshControl}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.head}>
        <View style={{ flex: 1 }}>
          <Text style={ui.title}>{title}</Text>
          {subtitle ? <Text style={ui.subtitle}>{subtitle}</Text> : null}
        </View>
        {action}
      </View>
      {children}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 4,
  },
})
