import { describe, expect, it } from 'vitest'
import { configDefu } from '../src/defu.ts'

describe('defu', () => {
  it('should merge nullish values correctly', () => {
    expect(configDefu({ a: 1, b: 2 }, { a: null, b: undefined })).toStrictEqual({ a: 1, b: 2 })
    expect(configDefu({ a: null, b: undefined }, { a: 1, b: 2 })).toStrictEqual({ a: null, b: undefined })
    expect(configDefu({ a: { b: null } }, { a: { b: 1 } })).toStrictEqual({ a: { b: null } })
  })

  it('should merge arrays in correct order', () => {
    expect(configDefu({ a: [2] }, { a: [1] })).toStrictEqual({ a: [1, 2] })
  })
})
