'use strict';

const test =
  require('node:test');

const assert =
  require('node:assert/strict');

const fs =
  require('node:fs');

const path =
  require('node:path');

const repoRoot =
  path.resolve(
    __dirname,
    '..',
    '..'
  );

const readinessPath =
  path.join(
    repoRoot,
    'docs',
    'OWNER_OPERATIONS.md'
  );

const demoPath =
  path.join(
    repoRoot,
    'docs',
    'QR_DEMO_SCRIPT.md'
  );

const briefingPath =
  path.join(
    repoRoot,
    'docs',
    'PRODUCT_BRIEF.md'
  );

console.log(
  'OWNER_OPERATIONS_RED_TEST_SETUP=PASS'
);

test(
  'locks the owner operations and QR demo readiness pack',
  () => {
    assert.equal(
      fs.existsSync(readinessPath),
      true,
      'owner operations guide must exist'
    );

    assert.equal(
      fs.existsSync(demoPath),
      true,
      'product demo script must exist'
    );

    assert.equal(
      fs.existsSync(briefingPath),
      true,
      'product briefing must exist'
    );

    const readiness =
      fs.readFileSync(
        readinessPath,
        'utf8'
      );

    const demo =
      fs.readFileSync(
        demoPath,
        'utf8'
      );

    const briefing =
      fs.readFileSync(
        briefingPath,
        'utf8'
      );

    const policy = fs.readFileSync(
      path.join(repoRoot, 'docs', 'AV_SILKS_2_CONSTITUTION.md'), 'utf8'
    );
    assert.ok(policy.includes('Ashok Kumar is the founder and owner of AV Silks'));
    assert.ok(policy.includes('ChatGPT is the only AI assistant approved'));

    const readinessMarkers = [
      'Ashok Kumar owns AV Silks',
      'White-label deployments require isolated data, accounts and credentials',
      '# AV Silks Owner Operations Guide',
      'Handloom White-Label + QR Provenance MVP',
      'Non-technical operating guide',
      'Brand change and access guide',
      'Owner-only branding',
      'Owner release checklist',
      'Source code backup and recovery',
      'Deployment guide',
      'Rollback readiness',
      'Security re-audit',
      'AI-assisted development disclosure',
      'ChatGPT as an engineering assistant',
      'Production approval remains separate',
    ];

    for (const marker of readinessMarkers) {
      assert.equal(
        readiness.includes(marker),
        true,
        `missing owner operations marker: ${marker}`
      );
    }

    const demoMarkers = [
      '# AV Silks QR Demo Script',
      '60–90 seconds',
      'Telugu',
      'English',
      'Problem',
      'Solution',
      'QR provenance',
      'Artisan traceability',
      'Benefits',
      'real saree',
      'printed QR',
      'public provenance verification',
    ];

    for (const marker of demoMarkers) {
      assert.equal(
        demo.includes(marker),
        true,
        `missing product demo marker: ${marker}`
      );
    }

    const briefingMarkers = [
      '# AV Silks Product Brief',
      'Problem',
      'Proposed solution',
      'Handloom worker',
      'QR provenance',
      'Artisan',
      'White-label',
      'Independent ownership',
      'Security',
      'Expected benefits',
      'Demo',
    ];

    for (const marker of briefingMarkers) {
      assert.equal(
        briefing.includes(marker),
        true,
        `missing product brief marker: ${marker}`
      );
    }
  }
);
