// One question: pick an answer, see why, go on.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Button from './Button';
import MathText from './MathText';
import { GRADE } from './study';
import { colors } from './theme';

export default function Card({ card, isRetry, onGrade }) {
  const [picked, setPicked] = useState(null);
  const answered = picked !== null;
  const options = card.type === 'mcq' ? card.choices.map((text, i) => [i, text])
    : card.type === 'tf' ? [[true, 'True'], [false, 'False']] : [];
  const right = picked === card.answer;

  return (
    <View style={styles.card}>
      <MathText size={19}>{card.question}</MathText>

      {options.map(([value, text]) => (
        <Pressable key={String(value)} disabled={answered} onPress={() => setPicked(value)}
          accessibilityRole="button" accessibilityLabel={text.replaceAll('$', '')}
          style={[styles.option, answered && value === card.answer && styles.right, answered && value === picked && !right && styles.wrong]}>
          <MathText>{text}</MathText>
        </Pressable>
      ))}

      {card.type === 'short' && !answered && <Button title="Show answer" onPress={() => setPicked('shown')} />}

      {answered && (
        <View style={styles.why}>
          <Text style={styles.verdict}>{card.type === 'short' ? 'Answer' : right ? 'Correct' : 'Not quite'}</Text>
          {card.type === 'short' && <MathText>{card.answer}</MathText>}
          <MathText size={16}>{card.explanation}</MathText>
          {isRetry && <Text style={styles.note}>Retry. Only your first try counts.</Text>}
        </View>
      )}

      {answered && (card.type === 'short' ? (
        <View style={styles.grades}>
          <Button title="Missed" quiet onPress={() => onGrade(GRADE.AGAIN)} />
          <Button title="Partly" quiet onPress={() => onGrade(GRADE.HARD)} />
          <Button title="Got it" quiet onPress={() => onGrade(GRADE.GOOD)} />
        </View>
      ) : (
        <Button title="Next" onPress={() => onGrade(right ? GRADE.GOOD : GRADE.AGAIN)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  option: { borderWidth: 1.5, borderColor: colors.line, borderRadius: 6, padding: 12, minHeight: 48, justifyContent: 'center' },
  right: { borderColor: colors.green, backgroundColor: colors.greenSoft },
  wrong: { borderColor: colors.red, backgroundColor: colors.redSoft },
  why: { borderLeftWidth: 3, borderLeftColor: colors.line, paddingLeft: 12, gap: 6 },
  verdict: { fontSize: 17, fontWeight: '700', color: colors.ink },
  note: { fontSize: 14, color: colors.mute },
  grades: { flexDirection: 'row', gap: 8 },
});
