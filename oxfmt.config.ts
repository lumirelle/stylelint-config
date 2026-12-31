import { oxfmt } from '@lumirelle/code-style/oxfmt'

export default oxfmt({
  ignorePatterns: ['fixtures/input/**', 'fixtures/output/**'],
})
