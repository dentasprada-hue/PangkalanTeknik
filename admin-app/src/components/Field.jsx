import { Text, TextInput, View } from 'react-native'
import { colors, ui } from '../lib/theme.js'

export default function Field({ label, hint, multiline, style, containerStyle, ...props }) {
  return (
    <View style={containerStyle}>
      {label ? <Text style={ui.label}>{label}</Text> : null}
      <TextInput
        style={[ui.input, multiline ? ui.inputMultiline : null, style]}
        placeholderTextColor={colors.muted}
        multiline={multiline}
        {...props}
      />
      {hint ? <Text style={[ui.hint, { marginTop: 5 }]}>{hint}</Text> : null}
    </View>
  )
}
