import { vi } from 'vitest'

/** Build a real Response object with a JSON body, like the API would send. */
export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

/** Replace global fetch with a mock that resolves to `response`. */
export function mockFetchResponse(response: Response) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(response)
}

/** Replace global fetch with a mock that never answers, to see "Loading". */
export function mockFetchPending() {
  return vi
    .spyOn(globalThis, 'fetch')
    .mockReturnValue(new Promise<Response>(() => {}))
}
