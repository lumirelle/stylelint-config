import { describe, expect, it, vi } from 'vitest'
import { ConfigComposer } from '../src/index.ts'
import type { StylelintConfig } from '../src/types.ts'

describe('config composer', () => {
  it('should create ConfigComposer instance correctly', async () => {
    const config = {
      rules: {
        test: true,
      },
    }
    const composer = new ConfigComposer(config)
    expect(composer).toBeInstanceOf(ConfigComposer)
    expect(composer).toBeInstanceOf(Promise)
    await expect(composer).resolves.toStrictEqual(config)
  })

  it('should create ConfigComposer instance with nothing', async () => {
    const composer = new ConfigComposer()
    expect(composer).toBeInstanceOf(ConfigComposer)
    expect(composer).toBeInstanceOf(Promise)
    await expect(composer).resolves.toStrictEqual({})
  })

  it('should mix multiple configs using .mix() method correctly', async () => {
    const config = {
      rules: {
        test: true,
      },
    }
    const config1 = {
      rules: {
        test: null,
      },
    }
    const config2 = {
      rules: {
        xxx: null,
      },
    }
    const composer = new ConfigComposer(config)
    await composer.mix(config1)
    await composer.mix(config2)
    await expect(composer).resolves.toStrictEqual({
      rules: {
        test: null,
        xxx: null,
      },
    })
  })

  it('should support Promise methods (then/catch/finally) correctly', async () => {
    const config = {
      rules: {
        test: true,
      },
    }
    const onFulfilled = vi.fn<(value: StylelintConfig) => void>()
    await new ConfigComposer(config).then(onFulfilled)
    expect(onFulfilled).toHaveBeenCalledWith(config)

    const onRejected = vi.fn<(reason: unknown) => void>()
    await new ConfigComposer(config).catch(onRejected)
    expect(onRejected).not.toHaveBeenCalled()

    const onFinally = vi.fn<() => void>()
    await new ConfigComposer(config).finally(onFinally)
    expect(onFinally).toHaveBeenCalledTimes(1)
  })
})
