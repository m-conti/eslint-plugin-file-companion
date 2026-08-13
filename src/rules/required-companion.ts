import type { Rule } from 'eslint';
import { existsSync } from 'node:fs';
import { parse, relative } from 'node:path';
import { minimatch } from 'minimatch';

export type RequiredCompanionEntry = {
  files: string | string[];
  companion: string | string[];
};

export type RequiredCompanionOptions = [RequiredCompanionEntry[]?];

function toArray<T>(value: T | T[] | undefined): T[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

function matchesAnyPattern(relativePath: string, patterns: string[]): boolean {
  return patterns.some((pattern) => minimatch(relativePath, pattern, { dot: true }));
}

const entrySchema = {
  type: 'object',
  properties: {
    files: {
      oneOf: [
        { type: 'string' },
        { type: 'array', items: { type: 'string' }, minItems: 1 },
      ],
    },
    companion: {
      oneOf: [
        { type: 'string' },
        { type: 'array', items: { type: 'string' }, minItems: 1 },
      ],
    },
  },
  required: ['files', 'companion'],
  additionalProperties: false,
} as const;

const schema = [
  {
    type: 'array',
    items: entrySchema,
  },
] as const;

const rule: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Require a companion file (e.g. Storybook story or spec) next to any file matching a given glob pattern.',
      url: 'https://github.com/resiolio/eslint-plugin-file-companion#required-companion',
    },
    schema: schema as unknown as Rule.RuleMetaData['schema'],
    messages: {
      missingCompanion: "File '{{ file }}' is missing its required companion file '{{ companion }}'.",
    },
  },
  create(context) {
    const filename = context.filename ?? context.getFilename();

    // Nothing to check for virtual/unsaved buffers.
    if (filename === '<input>' || filename === '<text>') {
      return {};
    }

    const entries = (context.options[0] ?? []) as RequiredCompanionEntry[];
    if (entries.length === 0) {
      return {};
    }

    const cwd = context.cwd ?? process.cwd();
    const relativePath = relative(cwd, filename);
    const { dir, name } = parse(filename);

    for (const entry of entries) {
      const filePatterns = toArray(entry.files);
      if (!matchesAnyPattern(relativePath, filePatterns)) {
        continue;
      }

      const companionSuffixes = toArray(entry.companion);
      for (const suffix of companionSuffixes) {
        const normalizedSuffix = suffix.startsWith('.') ? suffix.slice(1) : suffix;
        const companionFilename = `${name}.${normalizedSuffix}`;
        const companionPath = `${dir}/${companionFilename}`;

        if (!existsSync(companionPath)) {
          context.report({
            loc: { line: 1, column: 0 },
            messageId: 'missingCompanion',
            data: {
              file: relativePath,
              companion: companionFilename,
            },
          });
        }
      }
    }

    return {};
  },
};

export default rule;
