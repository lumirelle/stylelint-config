import { describe, expect, it } from 'vitest'
import { tailwindcss } from '../../src/index.ts'

describe('tailwindcss config', () => {
  it('should generate empty config when Tailwind CSS is disabled', () => {
    expect(tailwindcss(false)).toBeNull()
  })

  it('should generate Tailwind CSS config when enabled', () => {
    expect(tailwindcss(true)).toMatchInlineSnapshot(`
        {
          "extends": [
            "path/to/@dreamsicle.io/stylelint-config-tailwindcss",
          ],
        }
      `)
  })
})
