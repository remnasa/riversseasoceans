import { useEffect, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { fetchPosts } from '../api/posts'
import type { PostSummary } from '../api/types'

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
    <main style={styles.main}>
      <div style={styles.container}>
        <nav style={styles.nav}>
          <Link to="/" style={styles.navLink}>← Home</Link>
        </nav>
        <h1 style={styles.title}>Blog</h1>

        {state.status === 'loading' && (
          <p role="status" style={styles.meta}>Loading...</p>
        )}

        {state.status === 'error' && (
          <p role="alert" style={styles.meta}>
            Couldn't load posts. Please try again later.
          </p>
        )}

        {state.status === 'loaded' && state.posts.length === 0 && (
          <p style={styles.meta}>No posts yet.</p>
        )}

        {state.status === 'loaded' && state.posts.length > 0 && (
          <ul style={styles.list}>
            {state.posts.map((post) => (
              <li key={post.slug} style={styles.item}>
                <Link to={`/blog/${post.slug}`} style={styles.postLink}>
                  {post.title}
                </Link>
                {post.published_at && (
                  <span style={styles.date}>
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

const styles = {
  main: {
    minHeight: '100vh',
    background: '#0a1628',
    color: '#d4b896',
    fontFamily: 'Georgia, serif',
    padding: '3rem 1.5rem',
  },
  container: {
    maxWidth: '680px',
    margin: '0 auto',
  },
  nav: {
    marginBottom: '2rem',
  },
  navLink: {
    color: '#6baed6',
    textDecoration: 'none',
    fontSize: '0.9rem',
  },
  title: {
    fontSize: '2rem',
    color: '#c9a87c',
    marginBottom: '2rem',
    letterSpacing: '0.05em',
  },
  list: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  item: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    padding: '1rem 0',
    borderBottom: '1px solid rgba(212, 184, 150, 0.15)',
  },
  postLink: {
    color: '#d4b896',
    textDecoration: 'none',
    fontSize: '1.1rem',
  },
  date: {
    fontSize: '0.8rem',
    opacity: 0.5,
  },
  meta: {
    opacity: 0.6,
    fontSize: '0.9rem',
  },
} satisfies Record<string, CSSProperties>
