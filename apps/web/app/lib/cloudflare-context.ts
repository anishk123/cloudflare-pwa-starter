import { createContext } from 'react-router';

export type CloudflareEnv = { API: Fetcher; ASSETS: Fetcher };
export type CloudflareAppContext = { env: CloudflareEnv; ctx: ExecutionContext };

export const cloudflareContext = createContext<CloudflareAppContext>();
