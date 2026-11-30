import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { ui } from '../lib/theme.js'

export default function Screen({ title, subtitle, action, children, refreshControl, footer }) {
  return (
    <View style={ui.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[ui.content, footer ? styles.withFooter : null]}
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
      {footer}
    </View>
  )
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  withFooter: {
    paddingBottom: 104,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 4,
  },
})
