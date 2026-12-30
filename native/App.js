import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Button from './src/Button';
import Card from './src/Card';
import { loadProgress, saveProgress } from './src/storage';
import { answer, counts, courseOf, isOver, newSession, score, SESSION_SIZE } from './src/study';
import { colors, courseColors } from './src/theme';

export default function App() {
  const [progress, setProgress] = useState(null); // null until read from the phone
  const [session, setSession] = useState(null);   // null on the home screen

  useEffect(() => { loadProgress().then(setProgress); }, []);

  function grade(g) {
    const next = answer(session, progress, g);
    setSession(next.session);
    setProgress(next.progress);
    // Saved after every answer, so closing the app mid-session loses nothing.
    saveProgress(next.progress).catch(() => {});
  }

  const start = () => setSession(newSession(progress));

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <StatusBar style="dark" />
        {!progress ? null
          : !session ? <Home progress={progress} onStart={start} />
          : isOver(session) ? <Result session={session} onAgain={start} onHome={() => setSession(null)} />
          : <Question session={session} onGrade={grade} onQuit={() => setSession(null)} />}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function Home({ progress, onStart }) {
  const { due, fresh } = counts(progress);
  return (
    <View style={styles.page}>
      <Text style={styles.title}>Next Stop</Text>
      <Text style={styles.mute}>{due} due for review · {fresh} not seen yet</Text>
      <View style={styles.actions}><Button title={`Start ${SESSION_SIZE} questions`} onPress={onStart} /></View>
    </View>
  );
}

function Question({ session, onGrade, onQuit }) {
  const card = session.cards[session.index];
  const course = courseOf(card);
  return (
    // The key makes React start each card fresh, scrolled to the top with nothing picked.
    <ScrollView key={session.index} contentContainerStyle={styles.page}>
      <View style={styles.top}>
        <Text style={[styles.course, { color: courseColors[course.colorName] }]}>{course.code}</Text>
        <Text style={styles.mute}>{session.index + 1} / {session.cards.length}</Text>
        <Text style={styles.quit} onPress={onQuit} accessibilityRole="button">End</Text>
      </View>
      <Card card={card} isRetry={card.id in session.results} onGrade={onGrade} />
    </ScrollView>
  );
}

function Result({ session, onAgain, onHome }) {
  const { right, total } = score(session);
  return (
    <View style={styles.page}>
      <Text style={styles.title}>{right}/{total} correct</Text>
      <Text style={styles.mute}>First tries only.</Text>
      <View style={styles.actions}>
        <Button title="Home" quiet onPress={onHome} />
        <Button title={`Another ${SESSION_SIZE}`} onPress={onAgain} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  page: { padding: 20, gap: 14 },
  title: { fontSize: 32, fontWeight: '700', color: colors.ink },
  mute: { fontSize: 16, color: colors.mute },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  course: { fontSize: 16, fontWeight: '700' },
  quit: { marginLeft: 'auto', padding: 10, fontSize: 16, color: colors.mute },
  actions: { flexDirection: 'row', gap: 10 },
});
