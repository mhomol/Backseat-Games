import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_GAME_RULES } from '../data/defaultPreferences';
import { isThemeSeason } from '../types/theme';
import { stripHangmanSecret } from './hangman';
import { createSession, startGame } from './ruleEngine';
import { playerFromLocal, testSession } from './testUtils';

describe('session themeSeason', () => {
  it('stamps a valid season on every new session', () => {
    const host = playerFromLocal('host', 'Host', true);
    const session = createSession('abc', host, 'bingo', DEFAULT_GAME_RULES, 'barry', 'winter');
    assert.equal(session.themeId, 'barry');
    assert.equal(session.themeSeason, 'winter');
  });

  it('defaults to the device date when the caller omits season', () => {
    const host = playerFromLocal('host', 'Host', true);
    const session = createSession('abc', host, 'license-plates', DEFAULT_GAME_RULES, 'classic');
    assert.equal(isThemeSeason(session.themeSeason), true);
  });

  it('survives startGame and hangman secret stripping', () => {
    const host = playerFromLocal('host', 'Host', true);
    const guest = playerFromLocal('guest', 'Guest', false);
    let session = testSession('trip', host, 'hangman', DEFAULT_GAME_RULES, 'barry', 'fall');
    session = { ...session, players: [...session.players, guest] };
    session = startGame(session);
    assert.equal(session.themeSeason, 'fall');
    const outbound = stripHangmanSecret(session);
    assert.equal(outbound.themeSeason, 'fall');
    assert.equal(outbound.themeId, 'barry');
  });
});
