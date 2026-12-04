import { Redirect } from 'expo-router';

/** 1.7.0 kept this path so TestFlight bookmarks still open Guess the State. */
export default function GuessTheStateRedirect() {
  return <Redirect href="/trivia/guess-the-state" />;
}
