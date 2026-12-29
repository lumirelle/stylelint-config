import { describe, expect, it } from 'vitest'
import { stylistic } from '../../src/index.ts'

describe('stylistic config', () => {
  it('should generate empty config when stylistic is disabled', () => {
    expect(stylistic(false)).toBeNull()
  })

  it('should generate stylistic config with default settings', () => {
    expect(stylistic(true)).toMatchInlineSnapshot(`
        {
          "extends": [
            "path/to/@stylistic/stylelint-config",
          ],
          "rules": {
            "@stylistic/block-closing-brace-newline-after": [
              "always",
              {
                "ignoreAtRules": [
                  "if",
                  "else",
                ],
              },
            ],
            "@stylistic/indentation": 2,
            "@stylistic/max-line-length": 120,
            "@stylistic/string-quotes": "single",
          },
        }
      `)
    expect(stylistic({})).toMatchInlineSnapshot(`
        {
          "extends": [
            "path/to/@stylistic/stylelint-config",
          ],
          "rules": {
            "@stylistic/block-closing-brace-newline-after": [
              "always",
              {
                "ignoreAtRules": [
                  "if",
                  "else",
                ],
              },
            ],
            "@stylistic/indentation": 2,
            "@stylistic/max-line-length": 120,
            "@stylistic/string-quotes": "single",
          },
        }
      `)
  })

  it('should generate stylistic config with custom settings', () => {
    expect(stylistic({ indent: 'tab', quotes: 'double', maxLineLength: 200 })).toMatchInlineSnapshot(`
        {
          "extends": [
            "path/to/@stylistic/stylelint-config",
          ],
          "rules": {
            "@stylistic/block-closing-brace-newline-after": [
              "always",
              {
                "ignoreAtRules": [
                  "if",
                  "else",
                ],
              },
            ],
            "@stylistic/indentation": "tab",
            "@stylistic/max-line-length": 200,
            "@stylistic/string-quotes": "double",
          },
        }
      `)
  })
})
