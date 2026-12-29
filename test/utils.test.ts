import * as antfuInstallPkg from '@antfu/install-pkg'
import * as clackPrompts from '@clack/prompts'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ensurePackages,
  interopDefault,
  isInEditorEnv,
  isInGitHooksOrLintStaged,
  isPackageInScope,
} from '../src/utils.ts'

vi.mock(import('@clack/prompts'), { spy: true })
vi.mock(import('@antfu/install-pkg'), { spy: true })

const spiedFilter = vi.spyOn(Array.prototype, 'filter')
const spiedConfirm = vi.spyOn(clackPrompts, 'confirm')
const spiedInstallPackage = vi.spyOn(antfuInstallPkg, 'installPackage')

describe('utils', () => {
  beforeEach(() => {
    process.stdout.isTTY = true
    spiedConfirm.mockResolvedValue(true)
    spiedInstallPackage.mockResolvedValue({ stderr: '', stdout: '', exitCode: 0 })
    // Avoid CI environment interference
    vi.stubEnv('CI', '')
    // `clearMocks` runs before this hook, so clear after any setup that may use
    // `Array.prototype.filter` internally (otherwise those calls get recorded).
    spiedFilter.mockClear()
  })

  afterEach(() => {
    spiedConfirm.mockReset()
    spiedInstallPackage.mockReset()
  })

  describe('isPackageInScope utility', () => {
    it('should have `stylelint` in scope', () => {
      expect(isPackageInScope('stylelint')).toBe(true)
    })

    it('should not have `non-existing-package-name-xyz` in scope', () => {
      expect(isPackageInScope('non-existing-package-name-xyz')).toBe(false)
    })
  })

  describe('ensurePackages utility', () => {
    it('should `Array.filter` not be called in CI environment', async () => {
      vi.stubEnv('CI', 'true')
      expect(process.env.CI).toBe('true')
      expect(spiedFilter).not.toHaveBeenCalled()
      await expect(ensurePackages(['stylelint'], false)).resolves.toBeUndefined()
      expect(spiedFilter).not.toHaveBeenCalled()
    })

    it('should `Array.filter` not be called if `isTTY` false', async () => {
      const originalIsTTY = process.stdout.isTTY
      try {
        process.stdout.isTTY = false
        await expect(ensurePackages(['stylelint'], false)).resolves.toBeUndefined()
        expect(spiedFilter).not.toHaveBeenCalled()
      } finally {
        process.stdout.isTTY = originalIsTTY
      }
    })

    it('should not prompt and install for `stylelint`', async () => {
      await expect(ensurePackages(['stylelint'], false)).resolves.toBeUndefined()
      expect(spiedFilter).toHaveBeenCalledWith(expect.any(Function))
      expect(spiedConfirm).not.toHaveBeenCalled()
      expect(spiedInstallPackage).not.toHaveBeenCalled()
    })

    it('should throw error for `not-exist-package` if in editor', async () => {
      await expect(ensurePackages(['not-exist-package'], true)).rejects.toThrow(
        'The following packages are required but not installed: not-exist-package.',
      )
      expect(spiedFilter).toHaveBeenCalledWith(expect.any(Function))
      expect(spiedConfirm).not.toHaveBeenCalled()
      expect(spiedInstallPackage).not.toHaveBeenCalled()
    })

    it('should prompt and install for `not-exist-package`', async () => {
      await expect(ensurePackages(['not-exist-package'], false)).resolves.toBeUndefined()
      expect(spiedFilter).toHaveBeenCalledWith(expect.any(Function))
      expect(spiedConfirm).toHaveBeenCalledTimes(1)
      expect(spiedInstallPackage).toHaveBeenCalledTimes(1)
    })

    it('should prompt but not install for `not-exist-package` if user cancels', async () => {
      spiedConfirm.mockResolvedValue(false)
      await expect(ensurePackages(['not-exist-package'], false)).resolves.toBeUndefined()
      expect(spiedConfirm).toHaveBeenCalledTimes(1)
      expect(spiedInstallPackage).toHaveBeenCalledTimes(0)
    })

    it('should prompt one package not exists correctly', async () => {
      await expect(ensurePackages(['not-exist-package'], false)).resolves.toBeUndefined()
      expect(spiedConfirm).toHaveBeenCalledWith({
        message: 'Package is required for this config: not-exist-package. Do you want to install them?',
      })
    })

    it('should prompt more packages not exist correctly', async () => {
      await expect(ensurePackages(['not-exist-package', 'another-package'], false)).resolves.toBeUndefined()
      expect(spiedConfirm).toHaveBeenCalledWith({
        message:
          'Packages are required for this config: not-exist-package, another-package. Do you want to install them?',
      })
    })
  })

  describe('interopDefault utility', () => {
    it('should interop default correctly', async () => {
      await expect(interopDefault(Promise.resolve({ default: 42 }))).resolves.toBe(42)
      await expect(interopDefault(Promise.resolve(42))).resolves.toBe(42)
    })
  })

  describe('isInEditorEnv & isInGitHooksOrLintStaged', () => {
    it('should not in editor if in CI environment', () => {
      vi.stubEnv('CI', 'true')
      expect(isInEditorEnv()).toBe(false)
    })

    it('should not in editor if in Git hooks or lint-staged', () => {
      vi.stubEnv('GIT_PARAMS', 'true')
      expect(isInEditorEnv()).toBe(false)
    })

    it.each([
      ['VSCODE_PID', '1234'],
      ['VSCODE_CWD', '/some/path'],
      ['JETBRAINS_IDE', 'idea'],
      ['VIM', 'vim'],
      ['NVIM', 'nvim'],
    ])('should in editor if %s is set to %s', (envVar, value) => {
      vi.stubEnv(envVar, value)
      expect(isInEditorEnv()).toBe(true)
    })

    it('should not in Git hooks or lint-staged', () => {
      expect(isInGitHooksOrLintStaged()).toBe(false)
    })

    it.each([
      ['GIT_PARAMS', 'some-params'],
      ['VSCODE_GIT_COMMAND', 'some-command'],
      ['npm_lifecycle_script', 'lint-staged some-other-args'],
    ])('should in Git hooks or lint-staged if %s is set to %s', (envVar, value) => {
      vi.stubEnv(envVar, value)
      expect(isInGitHooksOrLintStaged()).toBe(true)
    })
  })
})
