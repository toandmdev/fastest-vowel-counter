// Vowel Counter Sprint: the program itself, loaded by main.ts.
// Reads /input/<id>.in, writes "<ASCII vowels>\n<lines with no vowel>\n" to /output/<id>.out.
// Lines end at LF; a final LF starts no new line; CR is an ordinary byte.
//
// Why a .cjs file: Node 22 strips the types of a .ts file before it runs it, and that step's cost grows
// with the file's size. main.ts is one line, so almost nothing is stripped; this plain CommonJS file is
// compiled by V8 directly. The score is net CPU time over ten mostly small tests, so start-up matters:
// locally this cut the overhead over a do-nothing entry from about 101 ms to 58 ms on the 4 examples.
'use strict';
const { readdirSync, readFileSync, writeFileSync } = require('node:fs');

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const files = readdirSync(inDir);
const name = files.find((f) => f.endsWith('.in')) || files[0];
const id = name.endsWith('.in') ? name.slice(0, -3) : name;

const V = new Uint8Array(256);
for (const c of 'aeiouAEIOU') V[c.charCodeAt(0)] = 1;

// Pair table R over two bytes (index = byte0 | byte1 << 8, little-endian Uint16), 64 KB:
//   bits 0-1 vowels in the pair, bit 2 pre (a vowel before the pair's first LF, or any vowel if no LF),
//   bit 3 lf (the pair holds an LF), bit 4 mid (both bytes are LF: one more empty line),
//   bit 5 post (a vowel after the LF).
// The table holds no line state, so its loads stay off the loop's dependency chain;
// the line state "has" lives in a register and is updated without branches.
function buildR() {
  const R = new Uint8Array(1 << 16);
  // A second byte that is neither vowel nor LF adds nothing: that row depends on the first byte only.
  const rowN = new Uint8Array(256);
  for (let x = 0; x < 256; x++) rowN[x] = x === 10 ? 8 : V[x] ? (1 | 4) : 0;
  for (let y = 0; y < 256; y++) {
    const off = y << 8;
    if (y !== 10 && V[y] === 0) { R.set(rowN, off); continue; }
    for (let x = 0; x < 256; x++) {
      const vx = V[x] === 1, vy = V[y] === 1;
      let t = (vx ? 1 : 0) + (vy ? 1 : 0);
      if (x === 10 && y === 10) t |= 8 | 16;
      else if (x === 10) t |= 8 | (vy ? 32 : 0);
      else if (y === 10) t |= 8 | (vx ? 4 : 0);
      else t |= vx || vy ? 4 : 0;
      R[off | x] = t;
    }
  }
  return R;
}

function count(b) {
  const n = b.length;
  let vowels = 0, empty = 0, has = 0, i = 0;
  if ((b.byteOffset & 3) === 0 && n >= 4096) {
    const R = buildR();
    const w = new Uint32Array(b.buffer, b.byteOffset, n >> 2);
    const m = w.length;
    for (let k = 0; k < m; k++) {
      const x = w[k];
      let t = R[x & 0xffff];
      vowels += t & 3;
      let has1 = has | ((t >> 2) & 1);
      let lf = (t >> 3) & 1;
      empty += (lf & (has1 ^ 1)) + ((t >> 4) & 1);
      has = (has1 & (lf ^ 1)) | (t >> 5);
      t = R[x >>> 16];
      vowels += t & 3;
      has1 = has | ((t >> 2) & 1);
      lf = (t >> 3) & 1;
      empty += (lf & (has1 ^ 1)) + ((t >> 4) & 1);
      has = (has1 & (lf ^ 1)) | (t >> 5);
    }
    i = m << 2;
  }
  // tail bytes (or the whole of a small or unaligned buffer)
  for (; i < n; i++) {
    const c = b[i];
    if (c === 10) { if (has === 0) empty++; has = 0; }
    else { const v = V[c]; vowels += v; has |= v; }
  }
  // last line without a final LF (a non-empty tail)
  if (n > 0 && b[n - 1] !== 10 && has === 0) empty++;
  return vowels + '\n' + empty + '\n';
}

writeFileSync(outDir + '/' + id + '.out', count(readFileSync(inDir + '/' + name)));
