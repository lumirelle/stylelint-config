import type { Nullable } from '@antfu/utils'
import { resolvePackagePath } from '../resolve'
import type { StylelintConfig } from '../types'

export function ordered(options: boolean): Nullable<StylelintConfig> {
  if (!options) {
    return null
  }
  return {
    extends: [resolvePackagePath('stylelint-config-recess-order')],
  }
}
