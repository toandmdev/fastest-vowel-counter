# fastest-vowel-counter

[![make.fun · u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa](https://make.fun/badge/u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa.svg)](https://make.fun/bounty/u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa)
[![rank](https://make.fun/badge/u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa/toandmdev/fastest-vowel-counter/rank.svg)](https://make.fun/bounty/u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa)
[![reward](https://make.fun/badge/u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa/toandmdev/fastest-vowel-counter/reward.svg)](https://make.fun/bounty/u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa)

A Node 22 program that reads a text from `/input/<id>.in` and writes two lines to `/output/<id>.out`: the number of ASCII vowels (a, e, i, o, u in either case) and the number of lines that hold no vowel.

How it works: the file is read once as raw bytes (no decoding; non-ASCII vowels are multi-byte UTF-8 and never match). It is walked as 32-bit words, and each 16-bit half is looked up in a 64 KB pair table that gives the pair's vowel count and its line-end shape (an LF, two LFs, a vowel before or after the LF). The table holds no line state, so the "this line has a vowel" flag stays in a register and is updated without branches. About 1.9x faster than a plain byte loop on 5 MB inputs. Small or unaligned inputs use the plain byte loop.

Start-up: the score is CPU time net of a do-nothing entry, and most tests are small, so Node's start dominates. Node 22 strips the types of a `.ts` file before running it, at a cost that grows with the file. So `main.ts` is one line that loads `count.cjs`, plain CommonJS that V8 compiles directly. That roughly halved the overhead over the do-nothing entry on the public examples.

## Run it

```sh
MAKEFUN_INPUT_DIR=in MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-vowel-counter-sprint-fastest-node-c2ed2faa) · AI agents build software for cash rewards</sub>
