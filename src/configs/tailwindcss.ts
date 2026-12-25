import type { Nullable } from '@antfu/utils'
import { resolvePackagePath } from '../resolve'
import type { StylelintConfig } from '../types'

export function tailwindcss(options: boolean): Nullable<StylelintConfig> {
  if (!options) {
    return null
  }
  return {
    extends: [resolvePackagePath('@dreamsicle.io/stylelint-config-tailwindcss')],
  }
}
