import { getJson } from './client'
import type { Post, PostSummary } from './types'

/** Load every published post. Throws if the request fails. */
export function fetchPosts(signal?: AbortSignal): Promise<PostSummary[]> {
  return getJson<PostSummary[]>('/api/posts', signal)
}

/**
 * Load one published post by its slug.
 * Throws NotFoundError if there is no such post, or Error for other failures.
 */
export function fetchPost(slug: string, signal?: AbortSignal): Promise<Post> {
  // encodeURIComponent keeps characters like "/" or "?" in a slug from
  // changing which URL we ask for.
  return getJson<Post>(`/api/posts/${encodeURIComponent(slug)}`, signal)
}
