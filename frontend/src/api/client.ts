/**
 * Thrown when the API answers 404 Not Found, so pages can tell
 * "this thing doesn't exist" apart from "something went wrong".
 */
export class NotFoundError extends Error {
  constructor(message = 'Not found') {
    super(message)
    this.name = 'NotFoundError'
  }
}

/**
 * Fetch a URL and parse the JSON body.
 *
 * `fetch` only rejects on network failures. A 404 or 500 still "succeeds",
 * so we check `response.ok` ourselves and throw for any error status.
 *
 * Pass an AbortSignal so a page can cancel the request when it unmounts.
 */
export async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })

  if (response.status === 404) {
    throw new NotFoundError(`${url} was not found`)
  }
  if (!response.ok) {
    throw new Error(`Request to ${url} failed with status ${response.status}`)
  }

  return (await response.json()) as T
}
