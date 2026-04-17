/// <reference types="vite/client" />

interface AppConfig {
  TRADE_DOMAIN: string
}

interface Window {
  getEnv: () => string
  getConfig: () => AppConfig
}
