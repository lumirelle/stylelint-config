import type { Nullable } from '@antfu/utils'
import postcssSCSS from 'postcss-scss'
import { resolvePackagePath } from '../resolve'
import { useSCSSRules } from '../rules/scss'
import type { OptionsOpinionated, StylelintOverrideConfig } from '../types'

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
