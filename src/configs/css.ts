import { useCSSRules } from '../rules/css'
import type { OptionsOpinionated, StylelintConfig } from '../types'

export function css(lessOpinionated: boolean | OptionsOpinionated): StylelintConfig {
  return {
    rules: useCSSRules(lessOpinionated),
  }
}
