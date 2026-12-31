import { execFile } from 'node:child_process'
import fs from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { toArray } from '@antfu/utils'
import stylelint from 'stylelint/package.json' with { type: 'json' }
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { OptionsConfig } from '../src/types.ts'

interface FixtureCase {
  name: string
  dirName: string
  configs: OptionsConfig
  filePatterns: string | string[]
}

const isWindows = process.platform === 'win32'
const timeout = isWindows ? 300_000 : 30_000
const cli = fileURLToPath(new URL(stylelint.bin.stylelint, import.meta.resolve('stylelint/package.json')))

// Node provides a custom promisified execFile that returns the child process too.
// oxlint-disable-next-line typescript/strict-void-return
const run = promisify(execFile)

async function fixFixture(cwd: string, files: string[]): Promise<void> {
  try {
    await run(process.execPath, [cli, ...files, '--fix'], { cwd })
  } catch (error) {
    // Stylelint exits with 2 when a fixture still has non-fixable lint errors.
    if (!(error instanceof Error && 'code' in error && error.code === 2)) throw error
  }
}

const fixtureCases: FixtureCase[] = [
  {
    name: 'should fix CSS',
    dirName: 'css',
    configs: {
      css: true,
      scss: false,
      less: false,
      tailwindcss: false,
      html: false,
      vue: false,
      stylistic: false,
      ordered: false,
    },
    filePatterns: 'css.css',
  },
  {
    name: 'should fix CSS and SCSS',
    dirName: 'css+scss',
    configs: {
      css: true,
      scss: true,
      less: false,
      tailwindcss: false,
      html: false,
      vue: false,
      stylistic: false,
      ordered: false,
    },
    filePatterns: ['css.css', 'scss.scss'],
  },
  {
    name: 'should fix CSS and Less',
    dirName: 'css+less',
    configs: {
      css: true,
      scss: false,
      less: true,
      tailwindcss: false,
      html: false,
      vue: false,
      stylistic: false,
      ordered: false,
    },
    filePatterns: ['css.css', 'less.less'],
  },
  {
    name: 'should fix CSS and CSS in HTML',
    dirName: 'css+html',
    configs: {
      css: true,
      scss: false,
      less: false,
      tailwindcss: false,
      html: true,
      vue: false,
      stylistic: false,
      ordered: false,
    },
    filePatterns: ['css.css', 'css.html'],
  },
  {
    name: 'should fix CSS and CSS in Vue',
    dirName: 'css+vue',
    configs: {
      css: true,
      scss: false,
      less: false,
      tailwindcss: false,
      html: false,
      vue: true,
      stylistic: false,
      ordered: false,
    },
    filePatterns: ['css.css', 'css.vue'],
  },
  {
    name: 'should fix CSS, SCSS, CSS in HTML',
    dirName: 'css+scss+html',
    configs: {
      css: true,
      scss: true,
      less: false,
      tailwindcss: false,
      html: true,
      vue: true,
      stylistic: false,
      ordered: false,
    },
    filePatterns: ['css.css', 'scss.scss', 'css.html'],
  },
  {
    name: 'should fix CSS, SCSS, CSS in Vue and SCSS in Vue',
    dirName: 'css+scss+vue',
    configs: {
      css: true,
      scss: true,
      less: false,
      tailwindcss: false,
      html: false,
      vue: true,
      stylistic: false,
      ordered: false,
    },
    filePatterns: ['css.css', 'scss.scss', 'css.vue', 'scss.vue'],
  },
  {
    name: 'should fix CSS, Less, CSS in HTML',
    dirName: 'css+less+html',
    configs: {
      css: true,
      scss: false,
      less: true,
      tailwindcss: false,
      html: true,
      vue: true,
      stylistic: false,
      ordered: false,
    },
    filePatterns: ['css.css', 'less.less', 'css.html'],
  },
  {
    name: 'should fix CSS, Less, CSS in Vue and Less in Vue',
    dirName: 'css+less+vue',
    configs: {
      css: true,
      scss: false,
      less: true,
      tailwindcss: false,
      html: false,
      vue: true,
      stylistic: false,
      ordered: false,
    },
    filePatterns: ['css.css', 'less.less', 'css.vue', 'less.vue'],
  },
  {
    name: 'should fix CSS with stylistic enabled',
    dirName: 'css+stylistic',
    configs: {
      css: true,
      scss: false,
      less: false,
      tailwindcss: false,
      html: true,
      vue: true,
      stylistic: true,
      ordered: false,
    },
    filePatterns: ['css.css', 'css.html', 'css.vue'],
  },
  {
    name: 'should fix CSS, SCSS with stylistic enabled',
    dirName: 'css+scss+stylistic',
    configs: {
      css: true,
      scss: true,
      less: false,
      tailwindcss: false,
      html: true,
      vue: true,
      stylistic: true,
      ordered: false,
    },
    filePatterns: ['css.css', 'css.html', 'css.vue', 'scss.scss', 'scss.vue'],
  },
  {
    name: 'should fix CSS, Less with stylistic enabled',
    dirName: 'css+less+stylistic',
    configs: {
      css: true,
      scss: false,
      less: true,
      tailwindcss: false,
      html: true,
      vue: true,
      stylistic: true,
      ordered: false,
    },
    filePatterns: ['css.css', 'css.html', 'css.vue', 'less.less', 'less.vue'],
  },
  {
    name: 'should fix CSS, SCSS with ordering enabled',
    dirName: 'css+scss+ordered',
    configs: {
      css: true,
      scss: true,
      less: false,
      tailwindcss: false,
      html: true,
      vue: true,
      stylistic: false,
      ordered: true,
    },
    filePatterns: ['css.css', 'css.html', 'css.vue', 'scss.scss', 'scss.vue'],
  },
  {
    name: 'should fix CSS, Less with ordering enabled',
    dirName: 'css+less+ordered',
    configs: {
      css: true,
      scss: false,
      less: true,
      tailwindcss: false,
      html: true,
      vue: true,
      stylistic: false,
      ordered: true,
    },
    filePatterns: ['css.css', 'css.html', 'css.vue', 'less.less', 'less.vue'],
  },
  {
    name: 'should fix CSS, in HTML and Vue with Tailwind CSS enabled',
    dirName: 'css+tailwind-should-not-output',
    configs: {
      css: true,
      scss: true,
      less: false,
      tailwindcss: true,
      html: true,
      vue: true,
      stylistic: false,
      ordered: false,
    },
    filePatterns: ['tailwind.css', 'tailwind-css.html', 'tailwind-css.vue'],
  },
  {
    name: 'should fix CSS, SCSS, in HTML and Vue with Tailwind CSS enabled',
    dirName: 'css+scss+tailwind-should-not-output',
    configs: {
      css: true,
      scss: true,
      less: false,
      tailwindcss: true,
      html: true,
      vue: true,
      stylistic: false,
      ordered: false,
    },
    filePatterns: ['tailwind.css', 'tailwind-css.html', 'tailwind-css.vue', 'tailwind.scss', 'tailwind-scss.vue'],
  },
  {
    name: 'should fix CSS, Less, in HTML and Vue with Tailwind CSS enabled',
    dirName: 'css+less+tailwind-should-not-output',
    configs: {
      css: true,
      scss: false,
      less: true,
      tailwindcss: true,
      html: true,
      vue: true,
      stylistic: false,
      ordered: false,
    },
    filePatterns: ['tailwind.css', 'tailwind-css.html', 'tailwind-css.vue', 'tailwind.less', 'tailwind-less.vue'],
  },
  {
    name: 'should apply all features with SCSS enabled',
    dirName: 'all (scss)',
    configs: {
      css: true,
      scss: true,
      less: false,
      tailwindcss: true,
      html: true,
      vue: true,
      stylistic: true,
      ordered: true,
    },
    filePatterns: [
      'css.css',
      'css.html',
      'css.vue',
      'scss.scss',
      'scss.vue',
      'tailwind.css',
      'tailwind-css.html',
      'tailwind-css.vue',
      'tailwind.scss',
      'tailwind-scss.vue',
      'js.js',
    ],
  },
  {
    name: 'should apply all features with Less enabled',
    dirName: 'all (less)',
    configs: {
      css: true,
      scss: false,
      less: true,
      tailwindcss: true,
      html: true,
      vue: true,
      stylistic: true,
      ordered: true,
    },
    filePatterns: [
      'css.css',
      'css.html',
      'css.vue',
      'less.less',
      'less.vue',
      'tailwind.css',
      'tailwind-css.html',
      'tailwind-css.vue',
      'tailwind.less',
      'tailwind-less.vue',
      'js.js',
    ],
  },
]

function processFixtureFile(file: string, input: string, output: string, processed: string): void {
  const content = fs.readFileSync(join(processed, file), 'utf8')
  const source = fs.readFileSync(join(input, file), 'utf8')
  const outputPath = join(output, file)
  if (content === source) {
    fs.rmSync(outputPath, { force: true })
    return
  }
  fs.mkdirSync(dirname(outputPath), { recursive: true })
  fs.writeFileSync(outputPath, content)
  const expected = fs.readFileSync(outputPath, 'utf8')
  expect(content).toBe(expected)
}

describe('fixtures', () => {
  beforeAll(() => {
    fs.rmSync('_fixtures', { recursive: true, force: true })
  })

  afterAll(() => {
    fs.rmSync('_fixtures', { recursive: true, force: true })
  })

  it.concurrent.each(fixtureCases)(
    '$name',
    async ({ dirName, configs, filePatterns }) => {
      const input = resolve('fixtures/input')
      const output = resolve('fixtures/output', dirName)
      const processed = resolve('_fixtures', dirName)

      fs.cpSync(input, processed, {
        recursive: true,
        filter: (src) => !src.includes('node_modules'),
      })
      fs.writeFileSync(
        join(processed, 'stylelint.config.js'),
        `
import lumirelle from '@lumirelle/stylelint-config'

export default lumirelle(
  ${JSON.stringify(configs)},
)
`,
      )

      await fixFixture(processed, toArray(filePatterns))

      const files = fs.globSync('**/*', {
        exclude: ['node_modules', 'stylelint.config.js'],
        cwd: processed,
      })

      expect(files.length).toBeGreaterThan(0)
      for (const file of files) {
        processFixtureFile(file, input, output, processed)
      }
    },
    timeout,
  )
})
