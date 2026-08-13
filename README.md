# eslint-plugin-file-companion

ESLint plugin that forces files matching a glob pattern to have one or more
"companion" files next to them (e.g. a Storybook story or a spec/test file).

## Install

```bash
pnpm add -D eslint-plugin-file-companion
```

Requires ESLint `^9.0.0 || ^10.0.0` with flat config.

## Usage

```js
// eslint.config.js
import fileCompanion from 'eslint-plugin-file-companion';

export default [
  {
    plugins: { 'file-companion': fileCompanion },
    rules: {
      'file-companion/required-companion': [
        'error',
        [
          { files: 'src/**/*.tsx', companion: ['stories.tsx', 'spec.tsx'] },
        ],
      ],
    },
  },
];
```

Given the config above, `src/components/Button.tsx` must have both
`src/components/Button.stories.tsx` and `src/components/Button.spec.tsx`
next to it, otherwise the rule reports an error.

## Options

`required-companion` takes a single option: an array of entries.

```ts
type RequiredCompanionEntry = {
  files: string | string[];   // glob pattern(s) matched against the file path
  companion: string | string[]; // suffix(es) appended to the file's base name
};
```

- `files` — a [minimatch](https://github.com/isaacs/minimatch) glob (or array
  of globs) matched against the file path relative to the ESLint working
  directory.
- `companion` — one or more suffixes. For a file `Button.tsx` and companion
  `stories.tsx`, the plugin checks for `Button.stories.tsx` in the same
  directory. All listed companions are required.

Multiple entries can be provided to apply different companion requirements
to different sets of files.

## Development

```bash
pnpm install
pnpm build
pnpm test
pnpm lint
```
