import { oxlint } from '@lumirelle/code-style/oxlint'

export default oxlint({
  typeAware: true,
  ignores: ['fixtures/input/**', 'fixtures/output/**'],
})
