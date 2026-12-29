import type { Nullable } from '@antfu/utils'
import { resolvePackagePath } from '../resolve.ts'
import { useLessRules } from '../rules/less.ts'
import type { OptionsOpinionated, StylelintOverrideConfig } from '../types.ts'
import { ensurePackages, interopDefault } from '../utils.ts'

export async function less(
  options: boolean,
  lessOpinionated: boolean | OptionsOpinionated,
  isInEditor: boolean,
): Promise<Nullable<StylelintOverrideConfig>> {
  if (!options) {
    return null
  }
  await ensurePackages(['postcss-less', 'stylelint-less'], isInEditor)
  const postcssLess = await interopDefault(import('postcss-less'))
  return {
    files: ['*.less', '**/*.less'],
    customSyntax: postcssLess,
    plugins: [resolvePackagePath('stylelint-less')],
    rules: useLessRules(lessOpinionated),
  }
}
