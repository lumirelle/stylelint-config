import { oxlint } from '@lumirelle/code-style'

export default oxlint({
  typeAware: true,
  ignores: ['fixtures/input/**', 'fixtures/output/**'],
})
