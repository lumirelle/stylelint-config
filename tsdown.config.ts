import { defineConfig } from 'tsdown'

export default defineConfig({
  // Let consumers import globs and path helpers without bundling the Stylelint factory and its parsers.
  entry: ['src/index.ts', 'src/factory.ts', 'src/globs.ts', 'src/resolve.ts'],
})
