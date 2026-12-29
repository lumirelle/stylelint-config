import { useCSSRules } from '../rules/css.ts'
import type { OptionsOpinionated, StylelintConfig } from '../types.ts'

export function css(lessOpinionated: boolean | OptionsOpinionated): StylelintConfig {
  return {
    rules: useCSSRules(lessOpinionated),
  }
}
