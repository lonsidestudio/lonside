import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import ts from 'typescript';

function loadModule(filePath) {
  const source = fs.readFileSync(filePath, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const module = { exports: {} };
  vm.runInNewContext(outputText, { module, exports: module.exports, process, Intl });
  return module.exports;
}

function withEnv(name, value, fn) {
  const previous = process.env[name];
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
  try {
    return fn();
  } finally {
    if (previous === undefined) delete process.env[name];
    else process.env[name] = previous;
  }
}

test('diagnostics v2 : prix et délais validés dans le brief', () => {
  const { DIAGNOSTICS } = loadModule('src/lib/offers.ts');
  assert.equal(DIAGNOSTICS.prototype.priceHt, 890);
  assert.equal(DIAGNOSTICS.prototype.launchPriceHt, 490);
  assert.equal(DIAGNOSTICS.prototype.deliveryBusinessDays, 3);
  assert.equal(DIAGNOSTICS.prototype.route, '/prototype');
  assert.equal(DIAGNOSTICS.ia.priceHt, 2900);
  assert.equal(DIAGNOSTICS.ia.deliveryBusinessDays, 5);
  assert.equal(DIAGNOSTICS.ia.route, '/ia');
  assert.equal(DIAGNOSTICS.ia.launchPriceHt, undefined, 'Pas de prix de lancement pour le Diagnostic IA');
});

test('prix de lancement : inactif par défaut, activé seulement par la variable dédiée', () => {
  withEnv('NEXT_PUBLIC_DIAGNOSTIC_PROTOTYPE_LAUNCH_PRICE', undefined, () => {
    const { getDiagnosticPrice } = loadModule('src/lib/offers.ts');
    assert.deepEqual({ ...getDiagnosticPrice('prototype') }, { currentHt: 890, regularHt: 890, isLaunchPrice: false });
  });
  withEnv('NEXT_PUBLIC_DIAGNOSTIC_PROTOTYPE_LAUNCH_PRICE', 'true', () => {
    const { getDiagnosticPrice } = loadModule('src/lib/offers.ts');
    assert.deepEqual({ ...getDiagnosticPrice('prototype') }, { currentHt: 490, regularHt: 890, isLaunchPrice: true });
    assert.equal(getDiagnosticPrice('ia').currentHt, 2900, 'Le Diagnostic IA ne change jamais de prix');
  });
});

test('sujets de contact : liste fermée utilisée par /contact?sujet=', () => {
  const { isContactSubject, DIAGNOSTICS } = loadModule('src/lib/offers.ts');
  for (const subject of ['diagnostic-prototype', 'diagnostic-ia', 'launch', 'embarque']) {
    assert.ok(isContactSubject(subject), `${subject} doit être accepté`);
  }
  assert.ok(!isContactSubject('<script>'));
  assert.ok(!isContactSubject(undefined));
  assert.ok(isContactSubject(DIAGNOSTICS.prototype.contactSubject));
  assert.ok(isContactSubject(DIAGNOSTICS.ia.contactSubject));
});

test('interrupteurs de contenu désactivés par défaut (Lille, engagements)', () => {
  withEnv('NEXT_PUBLIC_ENABLE_LILLE_PAGE', undefined, () =>
    withEnv('NEXT_PUBLIC_SHOW_ENGAGEMENTS', undefined, () => {
      const { featureFlags } = loadModule('src/lib/feature-flags.ts');
      assert.equal(featureFlags.lillePage, false);
      assert.equal(featureFlags.engagements, false);
    })
  );
});

test('CAE : aucune donnée inventée, le bloc reste masqué tant que les champs sont vides', () => {
  const { cae, isCaeConfigured, missingCaeFields } = loadModule('src/lib/cae.ts');
  if (!isCaeConfigured()) {
    assert.ok(missingCaeFields().length > 0);
  }
  const filled = { ...cae, name: 'X', legalForm: 'X', siret: 'X', streetAddress: 'X', postalCode: 'X', addressLocality: 'X' };
  assert.equal(isCaeConfigured(filled), true);
  assert.deepEqual([...missingCaeFields({ ...filled, siret: ' ' })], ['siret']);

  const block = fs.readFileSync('src/components/legal/CaeBlock.tsx', 'utf8');
  assert.ok(block.includes("process.env.NODE_ENV === 'production') return null"), 'Bloc CAE incomplet jamais publié');
});

test('.env.example est versionné et ne contient aucun secret renseigné', () => {
  assert.ok(fs.existsSync('.env.example'));
  const gitignore = fs.readFileSync('.gitignore', 'utf8');
  assert.ok(gitignore.includes('!.env.example'), '.env.example doit être exclu du .gitignore');

  const env = fs.readFileSync('.env.example', 'utf8');
  for (const secret of ['RESEND_API_KEY', 'SUPERVISION_TOKEN', 'NEXT_PUBLIC_POSTHOG_KEY']) {
    assert.match(env, new RegExp(`^${secret}=$`, 'm'), `${secret} doit rester vide dans .env.example`);
  }
  assert.doesNotMatch(env, /(re_[A-Za-z0-9]{8,}|ph[cxs]_[A-Za-z0-9]{8,}|sk_(live|test)_)/, 'Aucune clé réelle');
});
