// Comparação local: preserva texto, espaços e pontuação sem depender do modelo.
const tokens = text => text.match(/\s+|[\p{L}\p{M}\p{N}]+|[^\s]/gu) || [];
export function storyChanges(before, after) {
  const a = tokens(before), b = tokens(after);
  const width = b.length + 1;
  const table = new Uint16Array((a.length + 1) * width);
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      table[i * width + j] = a[i] === b[j] ? 1 + table[(i + 1) * width + j + 1]
        : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
  const old = a.map(text => ({ text, changed: true }));
  const current = b.map(text => ({ text, changed: true }));
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { old[i++].changed = false; current[j++].changed = false; }
    else if (table[(i + 1) * width + j] >= table[i * width + j + 1]) i++;
    else j++;
  }
  return { before: old, after: current };
}

export function writingParts(text, corrections = []) {
  const ranges = corrections.map(item => ({ ...item, start: text.indexOf(item.original) })).filter(item => item.start >= 0).sort((a,b) => a.start-b.start);
  const parts = []; let cursor = 0;
  for (const item of ranges) {
    if (item.start < cursor || !item.original) continue;
    parts.push({ text: text.slice(cursor, item.start) }, { text: item.original, suggestion: item.sugestao });
    cursor = item.start + item.original.length;
  }
  parts.push({ text: text.slice(cursor) });
  return parts;
}
