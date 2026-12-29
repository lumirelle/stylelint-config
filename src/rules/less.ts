import type { OptionsOpinionated } from '../types.ts'
import { useCSSRules } from './css.ts'

const lessRules = {
  // Recommended
  'at-rule-no-unknown': null,
  'declaration-property-value-no-unknown': null,
  'function-no-unknown': null,
  'media-query-no-invalid': null,
  'no-invalid-position-at-import-rule': null,
  'less/color-no-invalid-hex': true,
  'less/no-duplicate-variables': true,
  // Standard
  'selector-pseudo-class-no-unknown': [
    true,
    {
      ignorePseudoClasses: ['global'],
    },
  ],
  'import-notation': 'string',
} as const

export function useLessRules(
  lessOpinionated: boolean | OptionsOpinionated,
): Omit<ReturnType<typeof useCSSRules>, keyof typeof lessRules> & typeof lessRules {
  return {
    ...useCSSRules(lessOpinionated),
    ...structuredClone(lessRules),
  }
}
