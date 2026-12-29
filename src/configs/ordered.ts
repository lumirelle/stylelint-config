import type { Nullable } from '@antfu/utils'
import { resolvePackagePath } from '../resolve.ts'
import type { StylelintConfig } from '../types.ts'

export function ordered(options: boolean): Nullable<StylelintConfig> {
  if (!options) {
    return null
  }
  return {
    extends: [resolvePackagePath('stylelint-config-recess-order')],
  }
}
