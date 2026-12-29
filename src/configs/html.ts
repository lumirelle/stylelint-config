import type { Nullable } from '@antfu/utils'
import postcssHtml from 'postcss-html'
import type { StylelintOverrideConfig } from '../types.ts'

/**
 * @see https://github.com/Microsoft/vscode/blob/master/extensions/html/package.json
 */
const extensions = [
  '.html',
  '.htm',
  '.shtml',
  '.xhtml',
  '.xht',
  '.mdoc',
  '.jsp',
  '.asp',
  '.aspx',
  '.jshtm',
  '.volt',
  '.ejs',
  '.rhtml',
]

export function html(options: boolean): Nullable<StylelintOverrideConfig> {
  if (!options) {
    return null
  }
  return {
    files: extensions.flatMap((ext) => [`*${ext}`, `**/*${ext}`]),
    customSyntax: postcssHtml,
  }
}
