import { describePackagesApiSnapshots } from 'tsnapi/vitest'

// `describePackagesApiSnapshots` registers its own test suite.
// oxlint-disable-next-line vitest/require-hook
describePackagesApiSnapshots({
  packages: ['.'],
})
