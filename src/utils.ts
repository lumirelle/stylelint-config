import process from 'node:process'
import { fileURLToPath } from 'node:url'
import type { Awaitable } from '@antfu/utils'
import { isPackageExists } from 'local-pkg'

const scopeUrl = fileURLToPath(new URL('.', import.meta.url))
const isCwdInScope = isPackageExists('@lumirelle/stylelint-config')

function isEnvSet(name: string): boolean {
  const value = process.env[name]
  return value !== undefined && value !== ''
}

function hasDefault(value: unknown): value is { default: unknown } {
  return typeof value === 'object' && value !== null && 'default' in value
}

export function isPackageInScope(name: string): boolean {
  return isPackageExists(name, { paths: [scopeUrl] })
}

export async function ensurePackages(packages: (string | undefined)[], isInEditor: boolean): Promise<void> {
  if (isEnvSet('CI') || !process.stdout.isTTY || !isCwdInScope) {
    return
  }

  const nonExistingPackages = packages.filter(
    (name): name is string => name !== undefined && name !== '' && !isPackageInScope(name),
  )
  if (nonExistingPackages.length === 0) {
    return
  }

  if (isInEditor) {
    throw new Error(
      `[@lumirelle/stylelint-config] The following packages are required but not installed: ${nonExistingPackages.join(', ')}. Please install them to ensure proper functionality.`,
    )
  }

  const p = await import('@clack/prompts')
  const result = await p.confirm({
    message: `${nonExistingPackages.length === 1 ? 'Package is' : 'Packages are'} required for this config: ${nonExistingPackages.join(', ')}. Do you want to install them?`,
  })
  if (result === true) {
    const { installPackage } = await import('@antfu/install-pkg')
    await installPackage(nonExistingPackages, { dev: true })
  }
}

export async function interopDefault<T>(m: Awaitable<T>): Promise<T extends { default: infer U } ? U : T> {
  const resolved = await m
  if (hasDefault(resolved)) {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    return resolved.default as T extends { default: infer U } ? U : T
  }
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  return resolved as T extends { default: infer U } ? U : T
}

export function isInEditorEnv(): boolean {
  if (isEnvSet('CI')) {
    return false
  }
  if (isInGitHooksOrLintStaged()) {
    return false
  }
  return (
    isEnvSet('VSCODE_PID') || isEnvSet('VSCODE_CWD') || isEnvSet('JETBRAINS_IDE') || isEnvSet('VIM') || isEnvSet('NVIM')
  )
}

export function isInGitHooksOrLintStaged(): boolean {
  return (
    isEnvSet('GIT_PARAMS')
    || isEnvSet('VSCODE_GIT_COMMAND')
    || process.env.npm_lifecycle_script?.startsWith('lint-staged') === true
  )
}
