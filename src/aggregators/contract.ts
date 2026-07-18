export interface ModelPricing {
  prompt_per_million: number
  completion_per_million: number
  currency: string
}

export interface ModelProvider {
  name: string
  pricing: ModelPricing
  context_length: number
  max_completion_tokens: number
  latency?: number
}

export interface Model {
  id: string
  providers: ModelProvider[]
  top_provider: ModelProvider
  _aggregator?: string
}

export type AgentType = 'claude' | 'gpt' | 'any'

export interface Aggregator {
  readonly name: string
  readonly apiBase: string
  auth(): Promise<string>
  fetchModels(): Promise<Model[]>
  getBalance(): Promise<number>
  getUsage(): Promise<string>
  filterModels(models: Model[], agentType: AgentType): Model[]
}
