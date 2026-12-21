'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..', '..');

const config = JSON.parse(
  fs.readFileSync(
    path.join(root, 'firebase.json'), 'utf8'
  )
);

const rules = fs.readFileSync(
  path.join(root, 'frontend', 'firestore.rules'),
  'utf8'
);

function blocksFor(header) {
  const blocks = [];
  const lines = rules.split('\n');

  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() !== header) continue;

    let depth = 1;
    const body = [];

    for (let j = i + 1; j < lines.length; j++) {
      const line = lines[j].replace(/\/\/.*$/, '');

      const clean = line.replace(
        /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,
        ''
      );

      depth += (clean.match(/\{/g) || []).length;
      depth -= (clean.match(/\}/g) || []).length;

      if (depth === 0) break;

      body.push(line);
    }

    assert.equal(depth, 0, 'Unclosed rules block');
    blocks.push(body.join('\n'));
  }

  return blocks;
}

const products = blocksFor(
  'match /products/{productId} {'
);

const history = blocksFor(
  'match /priceHistory/{historyId} {'
);

function permissions(block) {
  return [...block.matchAll(
    /\ballow\s+([^;]+);/g
  )].map(m => m[1].replace(/\s+/g, ' ').trim());
}

test('Firebase uses canonical Firestore rules', () => {
  assert.equal(
    config.firestore.rules,
    'frontend/firestore.rules'
  );
});

test('Product rules contain both intended blocks', () => {
  assert.equal(products.length, 2);
  assert.equal(history.length, 1);
});

test('Catalogue reads require active product or admin', () => {
  assert.ok(permissions(products[1]).includes(
    'read: if resource.data.active == true || isAdmin()'
  ));
});

test('Product create and delete remain denied', () => {
  const p = permissions(products[1]);

  assert.ok(p.includes('create: if false'));
  assert.ok(p.includes('delete: if false'));
});

test('Product price changes require guarded validation', () => {
  const source = products[0].replace(/\s+/g, ' ');

  assert.match(source, /return isAdmin\(\) &&/);
  assert.match(source, /old\.active == true/);
  assert.match(source, /old\.get\("salePrice", null\) == null/);
  assert.match(source, /next\.price > 0/);
  assert.match(source, /next\.price <= 10000000/);
  assert.match(source, /next\.price != old\.price/);
  assert.match(source, /next\.updatedAt == request\.time/);
  assert.match(source, /!exists\(historyPath\)/);
  assert.match(source, /existsAfter\(historyPath\)/);

  assert.ok(permissions(products[0]).includes(
    'update: if validPriceUpdate()'
  ));
});

test('Deactivation permits only intended fields', () => {
  const allowed = permissions(products[1]);

  const updates = allowed.filter(
    item => item.startsWith('update:')
  );

  assert.equal(updates.length, 1);

  assert.equal(
    updates[0].replace(/\s+/g, ''),
    (
      'update:ifisAdmin()' +
      '&&resource.data.active==true' +
      '&&request.resource.data.active==false' +
      '&&request.resource.data.deactivatedAt==request.time' +
      '&&request.resource.data.updatedAt==request.time' +
      '&&request.resource.data.diff(resource.data)' +
      '.affectedKeys().hasOnly([' +
      '"active","deactivatedAt","updatedAt"])'
    )
  );

  assert.equal(allowed.length, 4);
});

test('Price history remains immutable and restricted', () => {
  const allowed = permissions(history[0]);

  assert.deepEqual(allowed, [
    'read: if isAdmin()',
    'create: if validHistory()',
    'update, delete: if false'
  ]);

  const source = history[0].replace(/\s+/g, ' ');

  assert.match(source, /entry\.oldPrice == before\.price/);
  assert.match(source, /entry\.newPrice == after\.price/);
  assert.match(source, /entry\.changedBy == request\.auth\.uid/);
  assert.match(source, /entry\.changedAt == request\.time/);
});

test('Price block has no extra allow statements', () => {
  assert.deepEqual(permissions(products[0]), [
    'update: if validPriceUpdate()',
    'read: if isAdmin()',
    'create: if validHistory()',
    'update, delete: if false'
  ]);
});

test('Default deny remains present', () => {
  assert.match(
    rules,
    /match\s+\/\{document=\*\*\}\s*\{\s*allow\s+read,\s*write:\s*if\s+false;\s*\}/
  );
});
