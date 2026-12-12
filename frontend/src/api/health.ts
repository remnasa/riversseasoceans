import { getJson } from './client'

interface HealthResponse {
  status: string
}

/** Ask the backend whether it is up. Throws if the request fails. */
export async function fetchHealth(signal?: AbortSignal): Promise<string> {
  const data = await getJson<HealthResponse>('/api/health', signal)
  return data.status
}
