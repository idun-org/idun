# @idun-org/idun

The [Idun website](https://idun.org), presenting digital identity tools from Workshop Europa.

## Repositories

- [@idun-org/idun](https://github.com/idun-org/idun): this website
- [@idun-org/eudi-verifier](https://github.com/idun-org/eudi-verifier): EUDI presentation verification foundation
- [@idun-org/altid](https://github.com/idun-org/altid): Danish AltID integration

## Development

Requires Bun 1.4 or newer. The site uses SvelteKit 3 and the official `@sveltejs/adapter-bun`.

Use Bun to install dependencies, check the project, and build it:

```sh
bun install
bun run check
bun run build
```

`bunfig.toml` makes package scripts run under the Bun runtime.

## Production

Build and start the standalone Bun server:

```sh
bun install --frozen-lockfile
bun run build
bun run start
```

Deploy `build/`, `package.json`, `bun.lock`, and the production dependencies. The server defaults to port 3000; set `HOST` and `PORT` as needed. Behind a reverse proxy, set `ORIGIN=https://idun.org` to specify the public origin.

This replaces the previous Vercel-specific adapter and configuration with a standalone Bun deployment.
