# @ai-agg-agg/aaa-sdk

Shared contracts, registry, and lib utilities consumed by [`aaa`](https://github.com/ai-agg-agg/aaa)
(the CLI core) and its plugins (`@ai-agg-agg/aggregator-polza`, `@ai-agg-agg/aggregator-routerai`,
`@ai-agg-agg/client-opencode`).

This package exists to break the circular dependency that would otherwise occur:
`aaa` core depends on its plugins (to install them), and plugins need `aaa`'s contracts
and utilities to implement them. `aaa-sdk` is a dependency-free leaf package that both
sides depend on normally, so there's no cycle.

Ships as raw TypeScript source (no build step) — consumers resolve `main` directly via
`moduleResolution: "bundler"`, same as Bun/tsc resolve any other `.ts` entry point.

## Install

```sh
bun add @ai-agg-agg/aaa-sdk
```

(Typically a transitive dependency — plugin authors add it directly; end users of `aaa`
never need to install it themselves.)

## What it provides

- **Contracts**: `Aggregator`, `Model`, `ModelProvider`, `ModelPricing`, `AgentType`
  (from `src/aggregators/contract.ts`); `Client`, `Plugin`, `Agent`, `PluginModelField`
  (from `src/clients/contract.ts`)
- **Registry**: `registry` — global singleton (`globalThis.__aaa_registry`) for
  aggregator/client plugin self-registration via oclif `init` hooks
- **Lib**: `httpGet`, `HttpError`, `ConnectionError` (HTTP client with timeout);
  `cacheSet`, `cacheGet`, `cacheStaleGet`, `isCacheFresh`, `cachePath` (filesystem
  JSON cache); `resolveAuth` (env var → GPG decrypt → error auth chain);
  `getUsdRubRate` (USD/RUB rate with cache + fallback); `log` (stderr logger)

## Development

Pure TypeScript, no build step required. Run type-checking directly:

```sh
bun install
tsc --noEmit
```

## License

MIT
