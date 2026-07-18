import type { Aggregator } from './aggregators/contract'
import type { Client } from './clients/contract'

interface Registry {
  aggregators: Map<string, Aggregator>
  clients: Map<string, Client>
  registerAggregator(a: Aggregator): void
  getAggregator(name: string): Aggregator
  listAggregators(): string[]
  registerClient(c: Client): void
  getClient(name: string): Client
  listClients(): string[]
}

declare global {
  var __aaa_registry: Registry | undefined
}

const ensureRegistry = (): Registry => {
  if (globalThis.__aaa_registry) return globalThis.__aaa_registry

  const reg: Registry = {
    aggregators: new Map<string, Aggregator>(),
    clients: new Map<string, Client>(),

    registerAggregator(a: Aggregator): void {
      if (this.aggregators.has(a.name)) {
        throw new Error(`Aggregator '${a.name}' is already registered`)
      }
      this.aggregators.set(a.name, a)
    },

    getAggregator(name: string): Aggregator {
      const a = this.aggregators.get(name)
      if (!a) {
        throw new Error(
          `Aggregator '${name}' not found. Install: bun add @ai-agg-agg/aggregator-${name}`,
        )
      }
      return a
    },

    listAggregators(): string[] {
      return [...this.aggregators.keys()]
    },

    registerClient(c: Client): void {
      if (this.clients.has(c.name)) {
        throw new Error(`Client '${c.name}' is already registered`)
      }
      this.clients.set(c.name, c)
    },

    getClient(name: string): Client {
      const c = this.clients.get(name)
      if (!c) {
        throw new Error(
          `Client '${name}' not found. Install: bun add @ai-agg-agg/client-${name}`,
        )
      }
      return c
    },

    listClients(): string[] {
      return [...this.clients.keys()]
    },
  }

  globalThis.__aaa_registry = reg
  return reg
}

export const registry = ensureRegistry()
