import type { Nullable } from '@antfu/utils'
import postcssSCSS from 'postcss-scss'
import { resolvePackagePath } from '../resolve.ts'
import { useSCSSRules } from '../rules/scss.ts'
import type { OptionsOpinionated, StylelintOverrideConfig } from '../types.ts'

export function scss(
  options: boolean,
  lessOpinionated: boolean | OptionsOpinionated,
): Nullable<StylelintOverrideConfig> {
  if (!options) {
    return null
  }
  return {
    files: ['*.scss', '**/*.scss'],
    customSyntax: postcssSCSS,
    plugins: [resolvePackagePath('stylelint-scss')],
    rules: useSCSSRules(lessOpinionated),
  }
}
