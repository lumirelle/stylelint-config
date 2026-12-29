import { describe, expect, it } from 'vitest'
import { html } from '../../src/index.ts'

describe('html config', () => {
  it('should generate empty config when HTML support is disabled', () => {
    expect(html(false)).toBeNull()
  })

  it('should generate HTML config with all rules when enabled', () => {
    expect(html(true)).toMatchInlineSnapshot(`
        {
          "customSyntax": [Function],
          "files": [
            "*.html",
            "**/*.html",
            "*.htm",
            "**/*.htm",
            "*.shtml",
            "**/*.shtml",
            "*.xhtml",
            "**/*.xhtml",
            "*.xht",
            "**/*.xht",
            "*.mdoc",
            "**/*.mdoc",
            "*.jsp",
            "**/*.jsp",
            "*.asp",
            "**/*.asp",
            "*.aspx",
            "**/*.aspx",
            "*.jshtm",
            "**/*.jshtm",
            "*.volt",
            "**/*.volt",
            "*.ejs",
            "**/*.ejs",
            "*.rhtml",
            "**/*.rhtml",
          ],
        }
      `)
  })
})
