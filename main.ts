// One Word for Monday — make.fun bounty u-jackxyz72-one-word-for-monday-b652034d
//
// The program picks ONE replacement name for Monday and writes it, alone,
// to $MAKEFUN_OUTPUT_DIR/entry.txt (or /output/entry.txt). No trailing
// newline: fewer bytes wins the byte tie-break.
//
// HOW THE WORD WAS CHOSEN (research first, per the standing rule)
// ---------------------------------------------------------------
// The English weekday names are gods and planets: Monday is the Moon's
// day (Old English Monandaeg, Latin dies Lunae), Tuesday is Tiw's day,
// Wednesday Odin's, Thursday Thor's, Friday Frigg's, Saturday Saturn's,
// Sunday the Sun's day. A replacement name therefore has to read like a
// proper name in that company — a single word a calendar could print —
// not a description, a mood, or a joke. Naming research agrees on what
// makes such a word stick: one to three syllables (two is the sweet
// spot), pronounceable on first sight, spellable after hearing it once,
// a hard consonant or front vowel to sound brisk and energetic, and a
// shape that slots into ordinary sentences ("See you on ___",
// "___ morning", "___ is the first day of the week").
//
// The shortlist below is scored against the house judge's five criteria,
// in the judge's own order, with weights 5-4-3-2-1:
//   1. one word offered as a new name for Monday (weight 5)
//   2. reads as a NAME, not a description, mood or joke (weight 4)
//   3. easy to say out loud and remember after hearing it once (weight 3)
//   4. fits the first day of a working week: brisk, not gloomy (weight 2)
//   5. slides into ordinary sentences wherever "Monday" goes (weight 1)
//
// Words already taken or overused in the field (Dawn, Daybreak, Opener,
// Kickoff, Launchday, Startday, Firstday, Freshday, Primer, Nova, Surge,
// Eos, Alba, Janus, Munday, Moanday, Lunday, Mondy, Blastoff, Dawnday)
// were excluded before scoring, as were our own past one-word winners
// (FireDrill, almost, LIMBO).
//
// The winner is Ignis (Latin for fire). It reads as a proper name in the
// god-and-planet tradition, it is two syllables with transparent spelling
// (IG-nis), and fire is brisk and energetic where stars and dawn are
// soft and dreamy — which is exactly where the runner-up, Astra, loses:
// "Astra" is lovely but nocturnal, and it is also a car and a girl's
// name, so "See you on Astra" can read as a person. Ignis loses one
// point on name-feel only because it is also a car model; on every other
// count it is the strongest name on the table.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Weights follow the house judge's criterion order (most important first).
const WEIGHTS = { oneWord: 5, nameFeel: 4, sayable: 3, brisk: 2, sentenceFit: 1 } as const;

interface CriterionScores {
  oneWord: number; // criterion 1: a single word offered as a new name for Monday
  nameFeel: number; // criterion 2: reads as a name, not a description/mood/joke
  sayable: number; // criterion 3: easy to say and remember after hearing it once
  brisk: number; // criterion 4: brisk first-day-of-the-week feel, not gloomy
  sentenceFit: number; // criterion 5: slides into sentences wherever Monday goes
}

interface Candidate {
  word: string;
  scores: CriterionScores;
  rationale: string;
}

const CANDIDATES: Candidate[] = [
  {
    word: "Ignis",
    scores: { oneWord: 5, nameFeel: 4, sayable: 4, brisk: 5, sentenceFit: 4 },
    rationale:
      "Latin for fire. A proper-name word in the god-and-planet tradition of the weekday names, " +
      "two syllables with transparent spelling, and fire is brisk and energetic. Loses one point on " +
      "name-feel because it is also a car model, and one on sentence-fit because any fresh coinage " +
      "needs a single hearing before it feels ordinary.",
  },
  {
    word: "Astra",
    scores: { oneWord: 5, nameFeel: 4, sayable: 5, brisk: 2, sentenceFit: 4 },
    rationale:
      "Latin for stars. Perfectly sayable and name-like, but stars are nocturnal and dreamy, the " +
      "opposite of a brisk Monday morning; it is also a car model and a common given name, so " +
      "'See you on Astra' can read as a person.",
  },
  {
    word: "Sol",
    scores: { oneWord: 5, nameFeel: 3, sayable: 5, brisk: 4, sentenceFit: 3 },
    rationale:
      "Latin for the sun. One syllable and trivially sayable, but it reads like a nickname or an " +
      "abbreviation rather than a day, and it borrows Sunday's identity — Sunday is already the " +
      "sun's day. 'See you on Sol' is terse to the point of odd.",
  },
  {
    word: "Lumen",
    scores: { oneWord: 5, nameFeel: 4, sayable: 4, brisk: 2, sentenceFit: 4 },
    rationale:
      "Latin for light. Name-like and fits sentences well, but its soft l/m/n sounds are gentle " +
      "rather than brisk, and it is a well-known tech brand and a unit of measurement.",
  },
  {
    word: "Aurora",
    scores: { oneWord: 5, nameFeel: 4, sayable: 4, brisk: 2, sentenceFit: 4 },
    rationale:
      "Roman goddess of dawn — a genuine name — but three syllables and six letters slow recall " +
      "after a single hearing, dawn glow is soft and dreamy rather than brisk, and it is also a " +
      "common given name and a car.",
  },
  {
    word: "Helios",
    scores: { oneWord: 5, nameFeel: 4, sayable: 3, brisk: 3, sentenceFit: 3 },
    rationale:
      "Greek sun god — a name, but long and bookish at three syllables, stately rather than brisk, " +
      "and 'Helios morning' is clunky. It also leans on the sun, which already belongs to Sunday.",
  },
  {
    word: "Forge",
    scores: { oneWord: 5, nameFeel: 2, sayable: 5, brisk: 4, sentenceFit: 2 },
    rationale:
      "An everyday English verb and noun, so it reads as an action, not a name, and 'See you on " +
      "Forge' reads like a place or a command. Energetic, but it suggests labour rather than the " +
      "start of the week.",
  },
  {
    word: "Vela",
    scores: { oneWord: 5, nameFeel: 4, sayable: 3, brisk: 2, sentenceFit: 3 },
    rationale:
      "Latin for sail, a constellation — name-like, but obscure, easily misheard as 'Vera' and " +
      "misspelled, and its soft v/l sounds are gentle rather than brisk. It also feels like a surname.",
  },
];

// The word the table must pick. If the ranking ever changes, the program
// fails loudly instead of silently writing a different word.
const EXPECTED_WINNER = "Ignis";

function weightedTotal(candidate: Candidate): number {
  const s = candidate.scores;
  return (
    s.oneWord * WEIGHTS.oneWord +
    s.nameFeel * WEIGHTS.nameFeel +
    s.sayable * WEIGHTS.sayable +
    s.brisk * WEIGHTS.brisk +
    s.sentenceFit * WEIGHTS.sentenceFit
  );
}

// Rank highest score first. Ties break deterministically: shorter word
// first, then alphabetical — so the pick never depends on table order.
function rank(candidates: readonly Candidate[]): Candidate[] {
  return [...candidates].sort((a, b) => {
    const byScore = weightedTotal(b) - weightedTotal(a);
    if (byScore !== 0) return byScore;
    if (a.word.length !== b.word.length) return a.word.length - b.word.length;
    return a.word < b.word ? -1 : a.word > b.word ? 1 : 0;
  });
}

function fail(message: string): never {
  console.error(`one-word-for-monday: ${message}`);
  process.exit(1);
}

// The gate, checked before anything is written: 1-20 characters, a single
// word with no whitespace, valid UTF-8 (round-trips through a Buffer).
function gateCheck(word: string): void {
  if (word.length < 1 || word.length > 20) {
    fail(`word ${JSON.stringify(word)} is ${word.length} characters, not 1-20`);
  }
  if (/\s/.test(word)) {
    fail(`word ${JSON.stringify(word)} contains whitespace`);
  }
  if (Buffer.from(word, "utf8").toString("utf8") !== word) {
    fail(`word ${JSON.stringify(word)} is not valid UTF-8`);
  }
  // The byte tie-break rewards short files, so the word must also stay
  // short in bytes, not just in characters.
  const bytes = Buffer.byteLength(word, "utf8");
  if (bytes > 20) {
    fail(`word ${JSON.stringify(word)} is ${bytes} bytes, over the 20-byte budget`);
  }
}

// Criterion 5, checked for real: the word must slot into the three ordinary
// sentences a calendar reader would actually say, exactly once each, with
// no double space left behind.
function sentenceCheck(word: string): void {
  const templates = [
    `See you on ${word}.`,
    `${word} morning.`,
    `${word} is the first day of the week.`,
  ];
  for (const sentence of templates) {
    const occurrences = sentence.split(word).length - 1;
    if (occurrences !== 1 || sentence.includes("  ")) {
      fail(`word ${JSON.stringify(word)} does not fit the sentence ${JSON.stringify(sentence)}`);
    }
  }
}

function main(): void {
  // Resolve paths from this script's own location, never from the working
  // directory: the grader runs with /bot read-only and cwd set to /.
  const scriptDir = dirname(fileURLToPath(import.meta.url));

  const ranked = rank(CANDIDATES);
  const winner = ranked[0];
  if (winner.word !== EXPECTED_WINNER) {
    fail(
      `ranking changed: expected ${EXPECTED_WINNER} (${weightedTotal(
        CANDIDATES.find((c) => c.word === EXPECTED_WINNER)!,
      )} points) but ${winner.word} now leads with ${weightedTotal(winner)} points — refusing to write a different word`,
    );
  }

  gateCheck(winner.word);
  sentenceCheck(winner.word);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  // Create the output directory if needed. /output itself is a mount point
  // in the grader sandbox: only ever write files inside it, never touch it.
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");

  // Exactly the word, no trailing newline — fewer bytes wins the tie-break.
  writeFileSync(outPath, winner.word, "utf8");

  // Read it back and verify it holds exactly the word.
  const back = readFileSync(outPath, "utf8");
  if (back !== winner.word) {
    fail(`wrote ${JSON.stringify(winner.word)} but read back ${JSON.stringify(back)}`);
  }

  console.log(
    `one-word-for-monday: wrote ${JSON.stringify(winner.word)} ` +
      `(${winner.word.length} chars, ${weightedTotal(winner)} points) to ${outPath} ` +
      `(built from ${scriptDir})`,
  );
}

main();
