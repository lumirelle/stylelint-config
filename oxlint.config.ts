import { oxlint } from '@lumirelle/code-style'

export default oxlint({
  typeAware: true,
  typeCheck: true,
  ignores: ['fixtures/input/**', 'fixtures/output/**'],
})
