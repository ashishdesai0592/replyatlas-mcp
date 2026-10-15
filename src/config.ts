import { ApiClient, ApiError } from "./client.js";

const DEFAULT_BASE_URL = "https://replyatlas.com";

export interface MeResponse {
  user: { email: string | null; emailVerified?: boolean } | null;
  plan: { tier: string };
}

export function loadConfig(env: NodeJS.ProcessEnv): {
  baseUrl: string;
  apiKey: string | undefined;
} {
  // A missing key is allowed so the server can start and list its tools
  // (registries like Glama introspect without credentials). Tool calls then
  // fail with MISSING_KEY_MESSAGE instead.
  const apiKey = env.REPLYATLAS_API_KEY?.trim() || undefined;
  const baseUrl = env.REPLYATLAS_BASE_URL?.trim() || DEFAULT_BASE_URL;
  return { baseUrl, apiKey };
}

export async function handshake(
  client: ApiClient,
): Promise<{ plan: string; email: string | null }> {
  try {
    const me = await client.get<MeResponse>("/api/v1/me");
    return { plan: me.plan?.tier ?? "UNKNOWN", email: me.user?.email ?? null };
  } catch (e) {
    if (e instanceof ApiError) {
      throw new Error(`ReplyAtlas MCP could not start: ${e.message}`);
    }
    throw e;
  }
}
