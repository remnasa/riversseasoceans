// These types mirror the backend's Pydantic schemas in
// backend/app/schemas/post.py. If a field changes there, change it here too.

/** One blog post, as returned by GET /api/posts/{slug}. */
export interface Post {
  id: number
  title: string
  slug: string
  /** The post body, written in Markdown. */
  body: string
  /** ISO 8601 date-time string (JSON has no date type), or null if unpublished. */
  published_at: string | null
}

/**
 * One item in the list returned by GET /api/posts.
 *
 * The backend currently uses the same schema (PostResponse) for the list and
 * for a single post, so a summary has every field a full post has. Keeping a
 * separate name lets the list page say what it means, and gives us one place
 * to change if the list endpoint ever returns less (for example, no body).
 */
export type PostSummary = Post
