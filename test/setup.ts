import { vi } from 'vitest'
import type * as ResolveModule from '../src/resolve.ts'

// Deterministic package paths for every test file, so snapshots don't depend
// on the absolute location of `node_modules`.
vi.mock('../src/resolve', async (importOriginal) => {
  const original = await importOriginal<typeof ResolveModule>()
  return {
    ...original,
    resolvePackagePath: vi.fn((packageName: string) => `path/to/${packageName}`),
  }
})
