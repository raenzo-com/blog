# Use Node.js and npm instead of Bun

The original plan named Bun as the runtime/package manager, but Astro 7's engines only support Node/npm/pnpm officially and its tested path (and shadcn/Astro tooling) assumes Node; the team chose **Node 26 + npm only** with a committed `package-lock.json` and `npm ci` in CI. This trades Bun's faster install/startup for a supported, reproducible toolchain that every integration was verified against.

## Considered Options

- Bun as package manager with Astro running on Bun (`bun --bun`) — faster startup, but outside Astro's declared/tested runtime path.
- Bun only for installs while running Astro under Node — still introduces a second toolchain and lockfile convention.

## Consequences

- No `bun.lock` or bun-specific docs/scripts; pin Node 26 via `.nvmrc`, `engines`, and `actions/setup-node`.
