import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { RuleTester } from 'eslint';
import { describe, it } from 'vitest';
import rule from '../src/rules/required-companion.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixturesDir = path.join(__dirname, 'fixtures');

const ruleTester = new RuleTester();

describe('required-companion', () => {
  it('validates files with and without required companions', () => {
    ruleTester.run('required-companion', rule, {
      valid: [
        {
          filename: path.join(fixturesDir, 'Button.tsx'),
          code: 'export const Button = () => null;',
          options: [[{ files: '**/*.tsx', companion: 'stories.tsx' }]],
        },
        {
          // No matching entry for .ts files, so nothing is required.
          filename: path.join(fixturesDir, 'Orphan.tsx'),
          code: 'export const Orphan = () => null;',
          options: [[{ files: '**/*.ts', companion: 'stories.tsx' }]],
        },
        {
          // `contains` doesn't match, so the entry is skipped entirely.
          filename: path.join(fixturesDir, 'Orphan.tsx'),
          code: 'export const Orphan = () => null;',
          options: [[{ files: '**/*.tsx', companion: 'stories.tsx', contains: '@storybook' }]],
        },
        {
          // `exceptContains` matches, so the file is excluded from the rule.
          filename: path.join(fixturesDir, 'Orphan.tsx'),
          code: '// no-companion\nexport const Orphan = () => null;',
          options: [[{ files: '**/*.tsx', companion: 'stories.tsx', exceptContains: 'no-companion' }]],
        },
        {
          // `exceptContains` regex matches, so the file is excluded from the rule.
          filename: path.join(fixturesDir, 'Orphan.tsx'),
          code: '// eslint-disable-next-line\nexport const Orphan = () => null;',
          options: [[{ files: '**/*.tsx', companion: 'stories.tsx', exceptContains: '/eslint-disable/' }]],
        },
      ],
      invalid: [
        {
          filename: path.join(fixturesDir, 'Orphan.tsx'),
          code: 'export const Orphan = () => null;',
          options: [[{ files: '**/*.tsx', companion: 'stories.tsx' }]],
          errors: [{ messageId: 'missingCompanion' }],
        },
        {
          filename: path.join(fixturesDir, 'Orphan.tsx'),
          code: 'export const Orphan = () => null;',
          options: [[{ files: '**/*.tsx', companion: ['stories.tsx', 'spec.tsx'] }]],
          errors: [
            { messageId: 'missingCompanion' },
            { messageId: 'missingCompanion' },
          ],
        },
        {
          // `contains` matches, so the entry applies.
          filename: path.join(fixturesDir, 'Orphan.tsx'),
          code: '// @storybook\nexport const Orphan = () => null;',
          options: [[{ files: '**/*.tsx', companion: 'stories.tsx', contains: '@storybook' }]],
          errors: [{ messageId: 'missingCompanion' }],
        },
        {
          // `exceptContains` doesn't match, so the entry still applies.
          filename: path.join(fixturesDir, 'Orphan.tsx'),
          code: 'export const Orphan = () => null;',
          options: [[{ files: '**/*.tsx', companion: 'stories.tsx', exceptContains: 'no-companion' }]],
          errors: [{ messageId: 'missingCompanion' }],
        },
      ],
    });
  });
});
