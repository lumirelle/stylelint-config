import type { Awaitable, Nullable } from '@antfu/utils'
import { configDefu } from './defu.ts'
import type { StylelintConfig, StylelintOverrideConfig } from './types.ts'

/**
 * Using the magic promise to implement a chainable config composer, when accessing this composer, user will get the final config.
 */
export class ConfigComposer extends Promise<StylelintConfig | StylelintOverrideConfig> {
  private readonly operations: ((config: StylelintConfig) => Promise<StylelintConfig>)[] = []

  public constructor(...configs: Awaitable<Nullable<StylelintConfig | StylelintOverrideConfig>>[]) {
    super(() => {
      // FIXME: The inherited Promise stays pending, so Vitest reports an async leak.
      // Awaiting the composer uses `toConfig()` via `then()`. Revisit `PromiseLike`
      // when we can drop `instanceof Promise` compatibility.
    })

    if (configs.length > 0) {
      void this.mix(...configs)
    }
  }

  /**
   * Mix the provided config, which will merge into the existing config.
   */
  public mix(...configs: Awaitable<Nullable<StylelintConfig | StylelintOverrideConfig>>[]): this {
    // oxlint-disable-next-line typescript/await-thenable
    const promises = Promise.all(configs)
    this.operations.push(async (config) => {
      const items = await promises
      const resolved = items.filter((item): item is StylelintConfig | StylelintOverrideConfig => item != null)
      let result: StylelintConfig = config
      for (const toMerge of resolved) {
        result = 'files' in toMerge ? configDefu({ overrides: [toMerge] }, result) : configDefu(toMerge, result)
      }
      return result
    })
    return this
  }

  /**
   * Resolve the pipeline and return the final config.
   *
   * This returns a promise. Calling `.then()` has the same effect.
   */
  public async toConfig(): Promise<StylelintConfig> {
    let config: StylelintConfig = {}
    for (const operation of this.operations) {
      // Operations are inherently sequential because each one receives the previous result.
      // oxlint-disable-next-line no-await-in-loop
      config = await operation(config)
    }
    return config
  }

  // oxlint-disable-next-line unicorn/no-thenable
  public override async then<TResult1 = StylelintConfig, TResult2 = never>(
    onFulfilled?: ((value: StylelintConfig) => TResult1 | PromiseLike<TResult1>) | null,
    onRejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    // oxlint-disable-next-line promise/prefer-catch
    return this.toConfig().then(onFulfilled, onRejected)
  }

  public override async catch<TResult = never>(
    onRejected?: ((reason: unknown) => TResult | PromiseLike<TResult>) | null,
  ): Promise<StylelintConfig | TResult> {
    return this.toConfig().catch(onRejected)
  }

  public override async finally(onFinally?: (() => void) | null): Promise<StylelintConfig> {
    return this.toConfig().finally(onFinally)
  }
}
