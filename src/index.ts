import type { ESLint, Linter } from 'eslint';
import requiredCompanion from './rules/required-companion.js';

export type FileCompanionPlugin = ESLint.Plugin & {
  configs: {
    recommended: Linter.Config;
  };
};

const plugin: FileCompanionPlugin = {
  meta: {
    name: 'eslint-plugin-file-companion',
    version: '0.1.0',
  },
  rules: {
    'required-companion': requiredCompanion,
  },
  configs: {
    recommended: {},
  },
};

plugin.configs.recommended = {
  plugins: {
    'file-companion': plugin,
  },
  rules: {
    'file-companion/required-companion': 'error',
  },
};

export default plugin;
export { requiredCompanion };
export type { RequiredCompanionEntry, RequiredCompanionOptions } from './rules/required-companion.js';
