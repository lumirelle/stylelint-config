import type { Awaitable, Nullable } from '@antfu/utils'
import { toArray } from '@antfu/utils'
import { isPackageExists } from 'local-pkg'
import { ConfigComposer } from './composer.ts'
import { css } from './configs/css.ts'
import { html } from './configs/html.ts'
import { less } from './configs/index.ts'
import { ordered } from './configs/ordered.ts'
import { scss } from './configs/scss.ts'
import { stylistic } from './configs/stylistic.ts'
import { tailwindcss } from './configs/tailwindcss.ts'
import { vue } from './configs/vue.ts'
import { GLOB_EXCLUDE } from './globs.ts'
import type { OptionsConfig, StylelintConfig, StylelintOverrideConfig } from './types.ts'
import { isInEditorEnv } from './utils.ts'

const ScssPackages = ['node-sass', 'sass', 'sass-embedded']

const VuePackages = ['vue', 'nuxt', 'vitepress', '@slidev/cli']

/**
 * Constructs a StyleLint configuration object.
 *
 * @param {OptionsConfig} options
 *   The options for generating the StyleLint configuration.
 * @param {(StylelintConfig | StylelintOverrideConfig)[]} userConfigs
 *   The user configurations to be mixed into the generated configuration.
 * @returns {Promise<StylelintConfig>}
 *   The mixed StyleLint configuration object.
 */
// `ConfigComposer` resolves itself, so wrapping the factory in `async` would hide its chainable methods.
// oxlint-disable-next-line typescript/promise-function-async
export function lumirelle(
  options: OptionsConfig = {},
  ...userConfigs: Awaitable<StylelintConfig | StylelintOverrideConfig>[]
): ConfigComposer {
  const {
    scss: userScssOptions,
    less: userLessOptions,
    tailwindcss: tailwindcssOptions = false,
    html: htmlOptions = true,
    vue: vueOptions = VuePackages.some((pkg) => isPackageExists(pkg)),
    ordered: orderedOptions = true,
    lessOpinionated: lessOpinionatedOptions = false,
    stylistic: stylisticOptions = {
      indent: 2,
      quotes: 'single',
      maxLineLength: 120,
    },
  } = options

  const isInEditor = isInEditorEnv()
  if (isInEditor) {
    // oxlint-disable-next-line no-console
    console.log('[@lumirelle/stylelint-config] Detected running in editor.')
  }

  let scssOptions = userScssOptions ?? false
  let lessOptions = userLessOptions ?? false
  if (userScssOptions == null && userLessOptions == null && ScssPackages.some((pkg) => isPackageExists(pkg))) {
    scssOptions = true
  }
  if (userScssOptions && userLessOptions) {
    lessOptions = false
    console.warn(
      '[@lumirelle/stylelint-config] You should not enable both SCSS and LESS support at the same time, LESS support is disabled.',
    )
  }

  // Base and additional configurations
  const configs: Awaitable<Nullable<StylelintConfig | StylelintOverrideConfig>>[] = [
    {
      allowEmptyInput: true,
      ignoreFiles: [...GLOB_EXCLUDE, ...toArray(options.ignoreFiles)],
    },
    css(lessOpinionatedOptions),
    scss(scssOptions, lessOpinionatedOptions),
    less(lessOptions, lessOpinionatedOptions, isInEditor),
    html(htmlOptions),
    vue(vueOptions, scssOptions, lessOptions, lessOpinionatedOptions),
    tailwindcss(tailwindcssOptions),
    stylistic(stylisticOptions),
    ordered(orderedOptions),
    ...userConfigs,
  ]

  // Merged user config
  return new ConfigComposer(...configs)
}
