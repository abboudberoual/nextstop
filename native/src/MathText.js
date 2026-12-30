// Text with formulas in it. Formulas are drawn from shapes prepared by scripts/render-math.mjs.
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { glyphs, math } from '../assets/math.json';
import { colors } from './theme';
import { pieces } from './tokens';

function Formula({ tex, size }) {
  const { up, width, height, draw } = math[tex];
  // A formula can't wrap, so one wider than the card is shrunk to fit.
  const room = useWindowDimensions().width - 70;
  const scale = Math.min(size, (room * 1000) / width) / 1000;
  const px = n => n * scale;
  return (
    // The inner box ends where the text line sits, so formulas line up with the words around them.
    <View style={{ width: px(width), height: px(height) }}>
      <View style={{ height: px(up) }} />
      <Svg style={StyleSheet.absoluteFill} width={px(width)} height={px(height)} viewBox={`0 ${-up} ${width} ${height}`}>
        {draw.map((d, i) => d.length === 5
          ? <Path key={i} d={glyphs[d[0]]} fill={colors.ink} transform={`matrix(${d[3]} 0 0 ${d[4]} ${d[1]} ${d[2]})`} />
          : <Rect key={i} x={d[0]} y={d[1]} width={d[2]} height={d[3]} fill={colors.ink} />)}
      </Svg>
    </View>
  );
}

export default function MathText({ children, size = 17 }) {
  return children.split('\n').map((line, i) => (
    // The label makes a screen reader say the line as a whole, not word by word.
    <View key={i} style={[styles.row, styles.wrap]} accessible accessibilityLabel={line.replaceAll('$', '')}>
      {pieces(line).map((piece, j) => (
        <View key={j} style={styles.row}>
          {piece.map((t, k) => t.tex
            ? <Formula key={k} tex={t.tex} size={size * 1.05} />
            : <Text key={k} style={{ fontSize: size, lineHeight: size * 1.5, color: colors.ink }}>{t.word}</Text>)}
        </View>
      ))}
    </View>
  ));
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'baseline', maxWidth: '100%' },
  wrap: { flexWrap: 'wrap', rowGap: 2 },
});
