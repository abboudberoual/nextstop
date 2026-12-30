import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from './theme';

export default function Button({ title, onPress, quiet }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={[styles.button, quiet && styles.quiet]}>
      <Text style={[styles.text, quiet && styles.quietText]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { flexGrow: 1, minHeight: 50, borderRadius: 6, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  quiet: { backgroundColor: colors.paper, borderWidth: 1.5, borderColor: colors.ink },
  text: { fontSize: 17, fontWeight: '600', color: colors.paper },
  quietText: { color: colors.ink },
});
