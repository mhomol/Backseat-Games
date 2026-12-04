import { StyleSheet, Text } from 'react-native';
import { SceneryScrollShell } from '@/components/brand/SceneryScrollShell';
import { SettingsSection } from '@/components/settings/SettingsSection';
import { colors, fonts } from '@/theme';

const SECTIONS = [
  {
    title: 'Getting started',
    body:
      'One phone hosts the game. Passengers join with the host join code — it works on cellular or Wi‑Fi. Keep Backseat Games open in the foreground during play. If you lose signal, re-enter the same join code and name to rejoin. If the host’s phone leaves, keep this app open so they can come back; the app does not hand hosting to a passenger. If they cannot return, start a new game with a new join code.',
  },
  {
    title: 'License Plates',
    body:
      'Spot plates from US states and Canadian provinces. Tap a cell to claim it; tap again to unclaim if car rules allow. Most plates when the host ends the game wins.',
  },
  {
    title: 'Sign Game',
    body:
      'Race from A to Z using words on road signs. Each player advances independently. Duplicate words are blocked unless car rules allow them. Q, X, and Z matching depends on your car rules.',
  },
  {
    title: 'Travel Bingo',
    body:
      'Each player gets a unique 5×5 card. Mark squares when you spot items. Win on a line or a full-card blackout, depending on car rules.',
  },
  {
    title: 'Hangman',
    body:
      'Solo: pick Easy, Medium, or Hard; words come from a local list on this phone. Online Hangman is exactly two phones: one player types a word, the other guesses letters. Roles swap each round. First to 5 points wins.',
  },
  {
    title: 'Color Catch',
    body:
      'Pick Easy (9 squares, middle marked) or Hard (unique 5×5). Colors are shuffled for every player and every new game. Tap when you spot that color on a vehicle. Win on a line or blackout, same as Travel Bingo.',
  },
  {
    title: 'Puzzles',
    body:
      'Start a Game opens Road Trip games, Puzzles, or Trivia. Join a Game still goes straight to a join code. Puzzles and Trivia stay on this phone — pass it around if you want to take turns. Fix the Mural cuts a landmark plate into pieces and scatters them; drag each rectangle onto the empty board until it snaps in. Easy is 12 pieces, Medium 24, Hard 54. Gather pieces brings loose pieces into view. When you finish, a card in the middle cheers You fixed the mural, names the state or province, and shows your time. Piece the USA scatters the lower 48 over a country silhouette (no state outlines). Drag a state onto its spot until it locks — loose pieces stay green, and a locked state changes color. Pinch to zoom. Use two fingers to move around. Gather pieces brings loose pieces into view. Northeast zooms into the small states; Whole map zooms out. Finishing pops a You pieced together the USA card with your time. Play again or Back. The header Back button leaves the puzzle without saving; swiping from the left edge does not. A timer starts on the first drag and stops when you finish; the time is not saved. Puzzles are not added to Your record.',
  },
  {
    title: 'Trivia',
    body:
      'Guess the State shows a US state outline; pick from four names. State Capitals shows an outline and four city names — the state name stays hidden until you answer. After each guess you see that state’s plate art. Ten rounds make a set. Trivia stays on this phone and is not added to Your record.',
  },
];

export default function HowToPlayScreen() {
  return (
    <SceneryScrollShell>
      {SECTIONS.map((section) => (
        <SettingsSection key={section.title} title={section.title}>
          <Text style={styles.body}>{section.body}</Text>
        </SettingsSection>
      ))}
    </SceneryScrollShell>
  );
}

const styles = StyleSheet.create({
  body: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.roadGray,
    lineHeight: 22,
  },
});
