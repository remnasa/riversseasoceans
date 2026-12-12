import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { fetchPosts } from '../api/posts'
import type { PostSummary } from '../api/types'
import styles from './BlogList.module.css'

// The page is always in exactly one of these states. Using one value for
// all three (instead of separate `loading` and `error` flags) means we can
// never show "Loading" and "No posts yet" at the same time by mistake.
type PageState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; posts: PostSummary[] }

export default function BlogList() {
  const [state, setState] = useState<PageState>({ status: 'loading' })

  useEffect(() => {
    // If the user leaves the page before the request finishes, cancel it
    // so we don't try to update a page that is no longer on screen.
    const controller = new AbortController()

    fetchPosts(controller.signal)
      .then((posts) => {
        if (!controller.signal.aborted) setState({ status: 'loaded', posts })
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'error' })
      })

    return () => controller.abort()
  }, [])

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <nav className={styles.nav}>
          <Link to="/" className={styles.navLink}>← Home</Link>
        </nav>
        <h1 className={styles.title}>Blog</h1>

        {state.status === 'loading' && (
          <p role="status" className={styles.meta}>Loading...</p>
        )}

        {state.status === 'error' && (
          <p role="alert" className={styles.meta}>
            Couldn't load posts. Please try again later.
          </p>
        )}

        {state.status === 'loaded' && state.posts.length === 0 && (
          <p className={styles.meta}>No posts yet.</p>
        )}

        {state.status === 'loaded' && state.posts.length > 0 && (
          <ul className={styles.list}>
            {state.posts.map((post) => (
              <li key={post.slug} className={styles.item}>
                <Link to={`/blog/${post.slug}`} className={styles.postLink}>
                  {post.title}
                </Link>
                {post.published_at && (
                  <span className={styles.date}>
                    {new Date(post.published_at).toLocaleDateString()}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}
