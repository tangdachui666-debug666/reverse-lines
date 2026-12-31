import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Reverse line order byte-for-byte. LF is the only line separator;
// every other byte stays inside its line untouched, including CR and BOM.
function flip(data: Buffer): Buffer {
  if (data.length === 0) return data;
  const starts = [0];
  for (let i = 0; i < data.length; i++) if (data[i] === 10) starts.push(i + 1);
  let count = starts.length;
  if (starts[count - 1] === data.length) count -= 1;
  const size = data.length + (data[data.length - 1] === 10 ? 0 : 1);
  const out = Buffer.allocUnsafe(size);
  let pos = 0;
  for (let k = count - 1; k >= 0; k--) {
    const from = starts[k];
    const to = k + 1 < starts.length ? starts[k + 1] - 1 : data.length;
    data.copy(out, pos, from, to);
    pos += to - from;
    out[pos] = 10;
    pos += 1;
  }
  return out;
}

const arg = process.argv[2];
if (arg) {
  process.stdout.write(flip(readFileSync(arg)));
} else {
  const names = readdirSync('/input');
  const name = names.find((n) => n.endsWith('.in')) ?? names[0];
  const id = name.endsWith('.in') ? name.slice(0, -3) : name;
  writeFileSync(join('/output', `${id}.out`), flip(readFileSync(join('/input', name))));
}
