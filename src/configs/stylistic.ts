import type { Nullable } from '@antfu/utils'
import { resolvePackagePath } from '../resolve.ts'
import type { StylelintConfig, StylisticConfig } from '../types.ts'

export function stylistic(options: boolean | StylisticConfig): Nullable<StylelintConfig> {
  if (options !== true && typeof options !== 'object') {
    return null
  }
  const { indent = 2, quotes = 'single', maxLineLength = 120 } = typeof options === 'object' ? options : {}
  return {
    extends: [resolvePackagePath('@stylistic/stylelint-config')],
    rules: {
      '@stylistic/indentation': indent,
      '@stylistic/string-quotes': quotes,
      '@stylistic/max-line-length': maxLineLength,
      '@stylistic/block-closing-brace-newline-after': [
        'always',
        {
          ignoreAtRules: ['if', 'else'],
        },
      ],
    },
  }
}
