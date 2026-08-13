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
      ],
    });
  });
});
