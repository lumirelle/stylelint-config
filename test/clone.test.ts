import cloneDeep from 'lodash.clonedeep'
import { describe, expect, it } from 'vitest'

describe('cloneDeep utility', () => {
  it('should deep clone objects with nested structures', () => {
    const a = {
      b: [1, 2],
      c: { d: [4, 5] },
      d: () => 42,
    }
    // `structuredClone` cannot clone functions.
    // oxlint-disable-next-line unicorn/prefer-structured-clone
    const result = cloneDeep(a)

    expect(result).toStrictEqual(a)
    expect(result).not.toBe(a)
    expect(result.b).not.toBe(a.b)
    expect(result.c).toStrictEqual(a.c)
    expect(result.c).not.toBe(a.c)
    expect(result.b).toStrictEqual(a.b)
    expect(result.d).toBe(a.d)
  })
})
