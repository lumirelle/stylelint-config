import type { Nullable } from '@antfu/utils'
import { resolvePackagePath } from '../resolve.ts'
import type { StylelintConfig } from '../types.ts'

export function tailwindcss(options: boolean): Nullable<StylelintConfig> {
  if (!options) {
    return null
  }
  return {
    extends: [resolvePackagePath('@dreamsicle.io/stylelint-config-tailwindcss')],
  }
}
