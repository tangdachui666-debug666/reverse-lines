import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Reverse the lines of a text file, byte for byte, preserving every
// non-LF byte exactly as it appeared in its original line.
// Grader mode (no argument): read the only file in /input (<id>.in),
// write /output/<id>.out. CLI mode: node main.ts <path> writes to stdout.
// Only LF (0x0A) ends a line; CR and every other byte belong to their line.
// A trailing LF ends the last line (no extra empty line); a last line
// without LF still counts and gains one in the output. Empty in, empty out.
function reversed(data: Buffer): Buffer {
  if (data.length === 0) return data;
  // Line spans [start, end) excluding the LF separators.
  const starts: number[] = [0];
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 0x0a) starts.push(i + 1);
  }
  let lines = starts.length;
  if (starts[lines - 1] === data.length) lines--; // trailing LF: no extra line
  const outLen = data.length + (data[data.length - 1] === 0x0a ? 0 : 1);
  const out = Buffer.allocUnsafe(outLen);
  let pos = 0;
  for (let k = lines - 1; k >= 0; k--) {
    const start = starts[k];
    const end = k + 1 < starts.length ? starts[k + 1] - 1 : data.length;
    data.copy(out, pos, start, end);
    pos += end - start;
    out[pos++] = 0x0a;
  }
  return out;
}

const arg = process.argv[2];
if (arg) {
  process.stdout.write(reversed(readFileSync(arg)));
} else {
  const name = readdirSync('/input').find((n) => n.endsWith('.in')) ?? readdirSync('/input')[0];
  const id = name.endsWith('.in') ? name.slice(0, -3) : name;
  writeFileSync(join('/output', id + '.out'), reversed(readFileSync(join('/input', name))));
}
