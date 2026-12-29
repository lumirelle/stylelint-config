import * as localPkg from 'local-pkg'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { css, html, less, ordered, scss, stylistic, tailwindcss, vue } from '../src/configs/index.ts'
import { ConfigComposer, GLOB_EXCLUDE, lumirelle } from '../src/index.ts'
import type { StylelintConfig, StylelintOverrideConfig } from '../src/types.ts'
import * as utils from './../src/utils.ts'

vi.mock(import('local-pkg'), { spy: true })

const spiedIsInEditorEnv = vi.spyOn(utils, 'isInEditorEnv')
const spiedLog = vi.spyOn(console, 'log')
const spiedWarn = vi.spyOn(console, 'warn')
const spiedIsPackageExists = vi.spyOn(localPkg, 'isPackageExists')

describe('factory config', () => {
  // These spies live at module scope, so reset their per-test implementations to
  // avoid leaking `mockReturnValue`/`mockImplementation` into later tests.
  // `clearMocks` only clears call history, not implementations.
  afterEach(() => {
    spiedIsInEditorEnv.mockReset()
    spiedIsPackageExists.mockReset()
  })

  it('should log if in editor', async () => {
    spiedIsInEditorEnv.mockReturnValue(true)
    await lumirelle()
    expect(spiedLog).toHaveBeenCalledTimes(1)
    expect(spiedLog).toHaveBeenCalledWith('[@lumirelle/stylelint-config] Detected running in editor.')
  })

  it('should construct default config correctly', async () => {
    await expect(lumirelle()).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css(false),
        html(true),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
        ordered(true),
      ),
    )
  })

  it('should construct config with user overrides correctly', async () => {
    const userConfigs: StylelintConfig[] = [
      { rules: { 'color-hex-case': 'upper' } },
      { rules: { 'color-hex-case': null } },
    ]
    const userOverrideConfigs: StylelintOverrideConfig[] = [
      { files: ['**/*.scss'], rules: { 'scss/dollar-variable-pattern': '^foo' } },
      { files: ['**/*.scss'], rules: { 'scss/dollar-variable-pattern': '^bar' } },
    ]
    await expect(lumirelle({}, ...userConfigs, ...userOverrideConfigs)).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css(false),
        html(true),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
        ordered(true),
        userConfigs[1],
        // `overrides` are processed by Stylelint itself
        { overrides: [userOverrideConfigs[0]!] },
        { overrides: [userOverrideConfigs[1]!] },
      ),
    )
  })

  it('should mix configs using .mix() method correctly', async () => {
    const userConfigs: StylelintConfig[] = [
      { rules: { 'color-hex-case': 'upper' } },
      { rules: { 'color-hex-case': null } },
    ]
    const userOverrideConfigs: StylelintOverrideConfig[] = [
      { files: ['**/*.scss'], rules: { 'scss/dollar-variable-pattern': '^foo' } },
      { files: ['**/*.scss'], rules: { 'scss/dollar-variable-pattern': '^bar' } },
    ]
    await expect(
      lumirelle().mix(userConfigs[0]).mix(userConfigs[1]).mix(userOverrideConfigs[0]).mix(userOverrideConfigs[1]),
    ).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css(false),
        html(true),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
        ordered(true),
        userConfigs[1],
        // `overrides` are processed by Stylelint itself
        { overrides: [userOverrideConfigs[0]!] },
        { overrides: [userOverrideConfigs[1]!] },
      ),
    )
  })

  it('should construct config with `css` forcibly enabled', async () => {
    // @ts-expect-error css cannot be disabled
    await expect(lumirelle({ css: false })).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css(false),
        html(true),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
        ordered(true),
      ),
    )
  })

  it('should construct config with `scss` enabled', async () => {
    await expect(lumirelle({ scss: true })).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css(false),
        scss(true, false),
        html(true),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
        ordered(true),
      ),
    )
  })

  it('should construct config with `scss` dependency', async () => {
    spiedIsPackageExists.mockImplementation((pkg) => pkg === 'sass')
    await expect(lumirelle()).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css(false),
        scss(true, false),
        html(true),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
        ordered(true),
      ),
    )
  })

  it('should construct config with `less` enabled', async () => {
    await expect(lumirelle({ less: true })).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css(false),
        less(true, false, false),
        html(true),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
        ordered(true),
      ),
    )
  })

  it('should construct config with `less` enabled and `scss` dependency (`scss` is ignored)', async () => {
    const lessPackages = new Set(['sass', 'postcss-less', 'stylelint-less'])
    spiedIsPackageExists.mockImplementation((pkg) => lessPackages.has(pkg))
    await expect(lumirelle({ less: true })).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css(false),
        less(true, false, false),
        html(true),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
        ordered(true),
      ),
    )
  })

  it('should construct config with both `scss` and `less` enabled (`less` is ignored)', async () => {
    await expect(lumirelle({ scss: true, less: true })).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css(false),
        scss(true, false),
        html(true),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
        ordered(true),
      ),
    )
    expect(spiedWarn).toHaveBeenCalledTimes(1)
    expect(spiedWarn).toHaveBeenCalledWith(
      '[@lumirelle/stylelint-config] You should not enable both SCSS and LESS support at the same time, LESS support is disabled.',
    )
  })

  it('should construct config with `html` disabled', async () => {
    await expect(lumirelle({ html: false })).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css(false),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
        ordered(true),
      ),
    )
  })

  it('should construct config with `vue` enabled', async () => {
    await expect(lumirelle({ vue: true })).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css(false),
        html(true),
        vue(true, false, false, false),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
        ordered(true),
      ),
    )
  })

  it('should construct config with `vue` dependency', async () => {
    spiedIsPackageExists.mockImplementation((pkg) => pkg === 'vue')
    await expect(lumirelle()).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css(false),
        html(true),
        vue(true, false, false, false),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
        ordered(true),
      ),
    )
  })

  it('should construct config  with `vue` and `scss` enabled', async () => {
    await expect(lumirelle({ vue: true, scss: true })).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css(false),
        scss(true, false),
        html(true),
        vue(true, true, false, false),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
        ordered(true),
      ),
    )
  })

  it('should construct config  with `vue` and `less` enabled', async () => {
    await expect(lumirelle({ vue: true, less: true })).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css(false),
        less(true, false, false),
        html(true),
        vue(true, false, true, false),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
        ordered(true),
      ),
    )
  })

  it('should construct config with `tailwindcss` enabled', async () => {
    await expect(lumirelle({ tailwindcss: true })).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css(false),
        html(true),
        tailwindcss(true),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
        ordered(true),
      ),
    )
  })

  it('should construct config with `stylistic` disabled', async () => {
    await expect(lumirelle({ stylistic: false })).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css(false),
        html(true),
        ordered(true),
      ),
    )
  })

  it('should construct config with `ordered` disabled', async () => {
    await expect(lumirelle({ ordered: false })).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css(false),
        html(true),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
      ),
    )
  })

  it('should construct config with less opinionated pattern rules correctly', async () => {
    await expect(lumirelle({ lessOpinionated: { pattern: true } })).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css({ pattern: true }),
        scss(false, { pattern: true }),
        html(true),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
        ordered(true),
      ),
    )
  })

  it('should construct config with less opinionated maintainability rules correctly', async () => {
    await expect(lumirelle({ lessOpinionated: { maintainability: true } })).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css({ maintainability: true }),
        scss(false, { maintainability: true }),
        html(true),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
        ordered(true),
      ),
    )
  })

  it('should construct config with all less opinionated rules correctly', async () => {
    await expect(lumirelle({ lessOpinionated: true })).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css(true),
        scss(false, true),
        html(true),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
        ordered(true),
      ),
    )
  })

  it('should construct config with all features enabled correctly', async () => {
    await expect(
      lumirelle({
        scss: true,
        less: true,
        html: true,
        vue: true,
        tailwindcss: true,
        stylistic: true,
        ordered: true,
      }),
    ).resolves.toStrictEqual(
      await new ConfigComposer(
        { allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE },
        css(false),
        scss(true, false),
        html(true),
        vue(true, true, true, false),
        tailwindcss(true),
        stylistic({ indent: 2, quotes: 'single', maxLineLength: 120 }),
        ordered(true),
      ),
    )
  })

  it('should construct config with all features disabled correctly', async () => {
    await expect(
      lumirelle({
        stylistic: false,
        scss: false,
        html: false,
        vue: false,
        less: false,
        tailwindcss: false,
        ordered: false,
      }),
    ).resolves.toStrictEqual(await new ConfigComposer({ allowEmptyInput: true, ignoreFiles: GLOB_EXCLUDE }, css(false)))
  })
})
