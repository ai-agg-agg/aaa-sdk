export interface Agent {
  name: string
  model: string
  plugin: string
  configFile: string
}

export interface PluginModelField {
  key: string
  description: string
}

export interface Plugin {
  name: string
  description: string
  configFile: string
  clientName: string
  agents: Agent[]
  modelFields: PluginModelField[]
}

export interface Client {
  readonly name: string
  discoverSources(): Promise<string[]>
  discoverPlugins(): Promise<Plugin[]>
  getCurrentModels(): Promise<Record<string, string>>
  applyAgentModel(agentName: string, modelKey: string, apiBase: string): Promise<void>
  applyPluginModelField(pluginName: string, fieldKey: string, modelKey: string, apiBase: string): Promise<void>
}
