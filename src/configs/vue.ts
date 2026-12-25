import type { Nullable } from '@antfu/utils'
import { getPackageInfoSync } from 'local-pkg'
import postcssHtml from 'postcss-html'
import semver from 'semver'
import { resolvePackagePath } from '../resolve'
import { useCSSRules } from '../rules/css'
import { useLessRules } from '../rules/less'
import { useSCSSRules } from '../rules/scss'
import type { OptionsOpinionated, StylelintOverrideConfig } from '../types'

export function vue(
  options: boolean,
  scss: boolean,
  less: boolean,
  lessOpinionated: boolean | OptionsOpinionated,
): Nullable<StylelintOverrideConfig> {
  if (!options) {
    return null
  }

  const stylelintVersion = getPackageInfoSync('stylelint')?.version ?? '0.0.0'
  let plugins: string[] | undefined
  let rules: NonNullable<StylelintOverrideConfig['rules']>

  if (scss) {
    plugins = [resolvePackagePath('stylelint-scss')]
    rules = useSCSSRules(lessOpinionated)
  } else if (less) {
    plugins = [resolvePackagePath('stylelint-less')]
    rules = useLessRules(lessOpinionated)
  } else {
    rules = useCSSRules(lessOpinionated)
    if (semver.gte(stylelintVersion, '16.13.0')) {
      rules['declaration-property-value-no-unknown'] = [
        true,
        { ignoreProperties: { '/.*/': String.raw`/v-bind\(.+\)/` } },
      ]
    }
    if (semver.gte(stylelintVersion, '14.5.0')) {
      rules['function-no-unknown'] = [true, { ignoreFunctions: ['v-bind'] }]
    } else if (semver.gte(stylelintVersion, '14.4.0')) {
      rules['function-no-unknown'] = null
    }
  }

  rules['selector-pseudo-class-no-unknown'] = [true, { ignorePseudoClasses: ['deep', 'global', 'slotted'] }]
  rules['selector-pseudo-element-no-unknown'] = [true, { ignorePseudoElements: ['v-deep', 'v-global', 'v-slotted'] }]
  rules['value-keyword-case'] = ['lower', { ignoreFunctions: ['v-bind'] }]

  const config: StylelintOverrideConfig = {
    files: ['**/*.vue'],
    customSyntax: postcssHtml,
    rules,
  }
  if (plugins !== undefined) {
    config.plugins = plugins
  }
  return config
}
