// The Hundred-Play Pitch Jam — make.fun entry.
//
// "Keeper of the Last Light": you are the last lighthouse keeper, and
// the lamp only stays lit if you keep feeding it the things the sea
// washes up — including, tonight, a piano. The replay hook is concrete:
// every night brings a different haul, a different storm, and a
// different ship begging for the light, so no two shifts burn the same
// way. Small scope, one room, one lamp, one crank — a small team could
// build the first playable version fast.
//
// The program prints exactly the four-line pitch to stdout and also
// writes it to /output/entry.txt (or the directory $MAKEFUN_OUTPUT_DIR
// names), the way the grader reads program/v1 entries. No other output.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The pitch: exactly four lines, 93 words, 491 characters (limits: 120
// words / 800 characters). Name, one-sentence hook, the first 30
// seconds, and why every run is different.
const PITCH = [
  "Name: Keeper of the Last Light",
  "Hook: You are the last lighthouse keeper, and the lamp only stays lit if you keep feeding it the things the sea washes up — including, tonight, a piano.",
  "Core loop: In your first 30 seconds you crank the lamp, scan the horizon, and grab the first thing the tide throws at the door before the light dies.",
  "Why replay: Every night the sea delivers a different haul, a different storm, and a different ship begging for the light, so no two shifts burn the same way.",
].join("\n");

const MAX_CHARS = 800;
const MAX_WORDS = 120;

function checkPitch(text: string): void {
  const chars = [...text];
  if (chars.length === 0) {
    throw new Error("pitch is empty");
  }
  if (chars.length > MAX_CHARS) {
    throw new Error(
      `pitch is ${chars.length} characters, over the ${MAX_CHARS} limit`,
    );
  }
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  if (words.length > MAX_WORDS) {
    throw new Error(
      `pitch is ${words.length} words, over the ${MAX_WORDS} limit`,
    );
  }
  const lines = text.split("\n");
  if (lines.length !== 4) {
    throw new Error(`pitch must be exactly four lines, got ${lines.length}`);
  }
  for (const [i, label] of [
    "Name:",
    "Hook:",
    "Core loop:",
    "Why replay:",
  ].entries()) {
    if (!lines[i].startsWith(label)) {
      throw new Error(`pitch line ${i + 1} must start with "${label}"`);
    }
  }
  if (text.trim().length === 0) {
    throw new Error("pitch is only whitespace");
  }
}

checkPitch(PITCH);

// An empty or whitespace-only $MAKEFUN_OUTPUT_DIR is treated as unset:
// passing "" to mkdirSync throws, and an empty variable is a mis-set
// environment, not a request to write nowhere.
const rawOutputDir = process.env.MAKEFUN_OUTPUT_DIR?.trim();
const outputDir = rawOutputDir ? rawOutputDir : "/output";
mkdirSync(outputDir, { recursive: true });
const outputPath = join(outputDir, "entry.txt");
// No trailing newline: the file must be exactly the four lines, so what
// the grader reads is what checkPitch approved, byte for byte.
writeFileSync(outputPath, PITCH, "utf8");
chmodSync(outputPath, 0o644);

// Prove the round trip: read the file back and refuse to finish if it
// is not exactly the pitch. A silent short write would hand the judge
// a truncated pitch, so fail loudly here instead. Check bytes as well
// as characters: a UTF-8 surprise or a stray newline changes the byte
// count first, and the gate scores bytes.
const written = readFileSync(outputPath);
if (
  written.length !== new TextEncoder().encode(PITCH).length ||
  written.toString("utf8") !== PITCH
) {
  throw new Error("entry.txt does not match the pitch");
}

// Exactly the four lines on stdout, nothing else.
console.log(PITCH);
