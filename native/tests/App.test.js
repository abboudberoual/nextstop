import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen } from '@testing-library/react-native';
import App from '../App';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);

const tap = async name => fireEvent.press(await screen.findByRole('button', { name }));

// Answers the card on screen, whatever its type.
async function answerCard() {
  if (screen.queryByText('Show answer')) {
    await tap('Show answer');
    await tap('Got it');
  } else {
    const end = 1; // the first button is "End"
    await fireEvent.press(screen.getAllByRole('button')[end]);
    await tap('Next');
  }
}

test('a session runs to the end, and progress is still there after closing the app', async () => {
  await AsyncStorage.clear();
  await render(<App />);
  expect(await screen.findByText('0 due for review · 150 not seen yet')).toBeTruthy();

  await tap('Start 10 questions');
  for (let i = 0; i < 20 && !screen.queryByText(/correct$/); i++) await answerCard();
  expect(screen.getByText(/^\d+\/10 correct$/)).toBeTruthy();

  await screen.unmount();
  await render(<App />);
  expect(await screen.findByText(/140 not seen yet/)).toBeTruthy();
});

test('damaged saved data starts fresh instead of crashing', async () => {
  await AsyncStorage.setItem('progress', '{oops');
  await render(<App />);
  expect(await screen.findByText(/150 not seen yet/)).toBeTruthy();
});
