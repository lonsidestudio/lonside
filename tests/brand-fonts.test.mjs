import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

function scan(dir, pattern, exts) {
  const hits = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) hits.push(...scan(full, pattern, exts));
    else if (exts.test(entry.name) && pattern.test(fs.readFileSync(full, 'utf8'))) hits.push(full);
  }
  return hits;
}

test('charte v1.0 : aucune occurrence de Geist dans src (JetBrains Mono pour les repères)', () => {
  const hits = scan('src', /geist/i, /\.(tsx?|css)$/);
  assert.deepEqual(hits, [], `Geist trouvé dans : ${hits.join(', ')}`);
});

test('charte v1.0 : polices centralisées dans src/lib/fonts.ts, auto-hébergées et en display swap', () => {
  const fonts = fs.readFileSync('src/lib/fonts.ts', 'utf8');
  for (const font of ['Antonio', 'Inter', 'JetBrains_Mono', 'Instrument_Serif']) {
    assert.ok(fonts.includes(`${font}(`), `${font} doit être déclarée dans src/lib/fonts.ts`);
  }
  assert.equal((fonts.match(/display: 'swap'/g) || []).length, 4, 'Toutes les polices doivent utiliser display: swap');

  const otherDeclarations = scan('src', /from ['"]next\/font\/google['"]/, /\.tsx?$/)
    .filter((f) => path.normalize(f) !== path.normalize('src/lib/fonts.ts'));
  assert.deepEqual(otherDeclarations, [], `Polices déclarées hors de src/lib/fonts.ts : ${otherDeclarations.join(', ')}`);
});

test('La Ligne : 1 px, 350 ms et neutralisée par prefers-reduced-motion', () => {
  const css = fs.readFileSync('src/app/globals.css', 'utf8');
  assert.match(css, /\.ligne\s*\{[^}]*transition: transform 350ms/);
  const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.match(reduced, /\.ligne\s*\{[^}]*transition: none/);
  const component = fs.readFileSync('src/components/ui/Ligne.tsx', 'utf8');
  assert.ok(component.includes('h-px'), 'La Ligne doit faire 1 px de haut');
  assert.ok(component.includes('aria-hidden="true"'), 'La Ligne est décorative');
});
