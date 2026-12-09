export interface ServerConfig {
  port: number;
  nodeEnv: string;
  dataMode: 'auto' | 'sample';
  dataGovApiKey: string;
  dataGovResourceId: string;
  allowedOrigins: string[];
  rateLimitMax: number;
  rateLimitWindowMs: number;
}

export function getServerConfig(): ServerConfig {
  const portRaw = Number(process.env.PORT ?? '4000');
  const port = Number.isFinite(portRaw) && portRaw > 0 ? portRaw : 4000;
  const dataMode = process.env.DATA_MODE === 'sample' ? 'sample' : 'auto';
  const allowedOriginsRaw =
    process.env.ALLOWED_ORIGINS ?? 'http://localhost:5173,http://127.0.0.1:5173';

  return {
    port,
    nodeEnv: process.env.NODE_ENV ?? 'development',
    dataMode,
    dataGovApiKey: (process.env.DATA_GOV_API_KEY ?? '').trim(),
    dataGovResourceId:
      (process.env.DATA_GOV_RESOURCE_ID ?? '').trim() || '9ef84268-d588-465a-a308-a864a43d0070',
    allowedOrigins: allowedOriginsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    rateLimitMax: 120,
    rateLimitWindowMs: 60_000,
  };
}
