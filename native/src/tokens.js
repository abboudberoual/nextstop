// Splits a line into pieces that can wrap like words. "so $x$, then" becomes
// [[so ], [$x$, ", "], [then]]: a comma stays on the same line as the formula before it.
export function pieces(line) {
  const out = [[]];
  for (const part of line.split(/(\$[^$]+\$)/)) {
    if (/^\$[^$]+\$$/.test(part)) { out.at(-1).push({ tex: part.slice(1, -1) }); continue; }
    for (const word of part.split(/(?<= )/).filter(Boolean)) {
      out.at(-1).push({ word });
      if (word.endsWith(' ')) out.push([]);
    }
  }
  return out.filter(piece => piece.length);
}

// Every formula in a question, for scripts/render-math.mjs.
export function formulas(q) {
  return [q.question, q.explanation, String(q.answer), ...(q.choices ?? []), ...(q.keywords ?? [])]
    .flatMap(text => pieces(text ?? '')).flat().filter(t => t.tex).map(t => t.tex);
}
