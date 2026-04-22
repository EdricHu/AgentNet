/// <reference types="vite/client" />

interface AppConfig {
  MOER_DOMAIN: any
  TRADE_DOMAIN: string
}

interface Window {
  getEnv: () => string
  getConfig: () => AppConfig
}
