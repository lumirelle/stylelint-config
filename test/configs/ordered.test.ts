import { describe, expect, it } from 'vitest'
import { ordered } from '../../src/index.ts'

describe('ordered config', () => {
  it('should generate empty config when property ordering is disabled', () => {
    expect(ordered(false)).toBeNull()
  })

  it('should generate ordered config with property ordering rules when enabled', () => {
    expect(ordered(true)).toMatchInlineSnapshot(`
        {
          "extends": [
            "path/to/stylelint-config-recess-order",
          ],
        }
      `)
  })
})
