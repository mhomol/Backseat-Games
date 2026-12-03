import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { BigButton } from '@/components/BigButton';
import { ContentCapsule } from '@/components/brand/ContentCapsule';
import { OnSkyText } from '@/components/brand/OnSkyText';
import { SceneryScreenFrame } from '@/components/brand/SceneryScreenFrame';
import { plateImageByCode } from '@/data/plateImages';
import { stateOutlineByCode } from '@/data/stateOutlines';
import {
  createGuessMatch,
  ROUNDS_PER_MATCH,
  scoreGuesses,
  type GuessMatch,
} from '@/puzzles/guessTheState';
import {
  playClaimFeedback,
  playInvalidFeedback,
  playRoundStartFeedback,
  playWinFeedback,
} from '@/services/feedback';
import { borders, colors, fonts, radii, spacing } from '@/theme';

type Phase = 'choosing' | 'revealed' | 'done';

function newMatch(): GuessMatch {
  return createGuessMatch();
}

export default function GuessTheStateScreen() {
  const [match, setMatch] = useState(newMatch);
  const [roundIndex, setRoundIndex] = useState(0);
  const [pickedCode, setPickedCode] = useState<string | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [phase, setPhase] = useState<Phase>('choosing');

  const round = match.rounds[roundIndex];
  const score = scoreGuesses(results);

  useEffect(() => {
    void playRoundStartFeedback();
  }, [match]);

  const outline = round ? stateOutlineByCode[round.answer.code] : undefined;
  const plate = round ? plateImageByCode[round.answer.code] : undefined;
  const pickedCorrect = pickedCode !== null && pickedCode === round?.answer.code;

  const statusLine = useMemo(() => {
    if (phase === 'done') {
      return `You got ${score.correct} of ${score.total}.`;
    }
    return `Round ${roundIndex + 1} of ${ROUNDS_PER_MATCH} · ${score.correct} correct`;
  }, [phase, roundIndex, score.correct, score.total]);

  const restart = () => {
    setMatch(newMatch());
    setRoundIndex(0);
    setPickedCode(null);
    setResults([]);
    setPhase('choosing');
  };

  const onPick = (code: string) => {
    if (phase !== 'choosing' || !round) {
      return;
    }
    const correct = code === round.answer.code;
    setPickedCode(code);
    setResults((current) => [...current, correct]);
    setPhase('revealed');
    if (correct) {
      void playClaimFeedback();
    } else {
      void playInvalidFeedback();
    }
  };

  const onAdvance = () => {
    if (roundIndex + 1 >= match.rounds.length) {
      setPhase('done');
      void playWinFeedback();
      return;
    }
    setRoundIndex((index) => index + 1);
    setPickedCode(null);
    setPhase('choosing');
  };

  if (!round) {
    return null;
  }

  return (
    <SceneryScreenFrame variant="join">
      <OnSkyText style={styles.status}>{statusLine}</OnSkyText>
      {phase === 'done' ? (
        <ContentCapsule style={styles.doneCard}>
          <Text style={styles.doneTitle}>Trip complete</Text>
          <Text style={styles.doneBody}>{statusLine} Pass the phone and try another set.</Text>
          <BigButton label="Play again" onPress={restart} variant="accent" />
          <BigButton
            label="Back to puzzles"
            onPress={() => {
              router.back();
            }}
            variant="secondary"
          />
        </ContentCapsule>
      ) : (
        <>
          <ContentCapsule style={styles.board}>
            {outline ? (
              <Image
                source={outline}
                style={styles.outline}
                resizeMode="contain"
                accessibilityLabel="State outline"
              />
            ) : null}
            {phase === 'revealed' ? (
              <View style={styles.reveal}>
                {plate ? (
                  <Image
                    source={plate}
                    style={styles.plate}
                    resizeMode="cover"
                    accessibilityLabel={`${round.answer.name} plate art`}
                  />
                ) : null}
                <Text style={styles.revealTitle}>
                  {pickedCorrect ? 'You got it!' : 'That was close.'}
                </Text>
                <Text style={styles.revealName}>
                  It is {round.answer.name} ({round.answer.code}).
                </Text>
              </View>
            ) : (
              <Text style={styles.prompt}>Guess the state from its shape.</Text>
            )}
          </ContentCapsule>
          <View style={styles.choices}>
            {round.choices.map((choice) => {
              const selected = pickedCode === choice.code;
              const isAnswer = choice.code === round.answer.code;
              const showMark = phase === 'revealed';
              return (
                <Pressable
                  key={choice.code}
                  accessibilityRole="button"
                  accessibilityLabel={choice.name}
                  disabled={phase !== 'choosing'}
                  onPress={() => {
                    onPick(choice.code);
                  }}
                  style={({ pressed }) => [
                    styles.choice,
                    pressed && phase === 'choosing' && styles.choicePressed,
                    showMark && isAnswer && styles.choiceCorrect,
                    showMark && selected && !isAnswer && styles.choiceWrong,
                  ]}
                >
                  <Text style={styles.choiceLabel}>{choice.name}</Text>
                </Pressable>
              );
            })}
          </View>
          {phase === 'revealed' ? (
            <BigButton
              label={roundIndex + 1 >= match.rounds.length ? 'See score' : 'Next state'}
              onPress={onAdvance}
              variant="accent"
            />
          ) : null}
        </>
      )}
    </SceneryScreenFrame>
  );
}

const styles = StyleSheet.create({
  status: {
    fontFamily: fonts.display,
    fontSize: 16,
    marginBottom: spacing.sm,
  },
  board: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  outline: {
    width: '100%',
    height: 220,
  },
  prompt: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 16,
    color: colors.roadGray,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  reveal: {
    alignItems: 'center',
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  plate: {
    width: 220,
    height: 120,
    borderRadius: radii.md,
    borderWidth: borders.thick,
    borderColor: colors.roadGrayLight,
  },
  revealTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 20,
    color: colors.roadGray,
    marginTop: spacing.sm,
  },
  revealName: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: colors.roadGray,
    textAlign: 'center',
  },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  choice: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: colors.cream,
    borderWidth: borders.thick,
    borderColor: colors.roadGrayLight,
    borderRadius: radii.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    minHeight: 56,
    justifyContent: 'center',
  },
  choicePressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  choiceCorrect: {
    borderColor: colors.plateMine,
    backgroundColor: '#E7F8EA',
  },
  choiceWrong: {
    borderColor: colors.coral,
    backgroundColor: '#FDE8EE',
  },
  choiceLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.roadGray,
    textAlign: 'center',
  },
  doneCard: {
    gap: spacing.md,
  },
  doneTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 24,
    color: colors.roadGray,
    textAlign: 'center',
  },
  doneBody: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.roadGray,
    textAlign: 'center',
    lineHeight: 22,
  },
});
