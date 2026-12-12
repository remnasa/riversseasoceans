import { useEffect, useState, type CSSProperties } from 'react'
import { Link, useParams } from 'react-router'
import Markdown from 'react-markdown'
import { NotFoundError } from '../api/client'
import { fetchPost } from '../api/posts'
import type { Post } from '../api/types'

type PageState =
  | { status: 'loading' }
  | { status: 'not-found' }
  | { status: 'error' }
  | { status: 'loaded'; post: Post }

export default function PostDetail() {
  const { slug } = useParams()

  return (
    <main style={styles.main}>
      <div style={styles.container}>
        <nav style={styles.nav}>
          <Link to="/blog" style={styles.navLink}>← Blog</Link>
        </nav>
        {/*
          `key={slug}` gives each post its own fresh copy of PostContent.
          When the slug in the URL changes, React throws the old one away
          (and its state), so we start again from "loading".
        */}
        {slug ? <PostContent key={slug} slug={slug} /> : <NotFound />}
      </div>
    </main>
  )
}

function PostContent({ slug }: { slug: string }) {
  const [state, setState] = useState<PageState>({ status: 'loading' })

  useEffect(() => {
    // Cancel the request if the user moves on before it finishes.
    const controller = new AbortController()

    fetchPost(slug, controller.signal)
      .then((post) => {
        if (!controller.signal.aborted) setState({ status: 'loaded', post })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        if (error instanceof NotFoundError) {
          setState({ status: 'not-found' })
        } else {
          setState({ status: 'error' })
        }
      })

    return () => controller.abort()
  }, [slug])

  switch (state.status) {
    case 'loading':
      return <p role="status" style={styles.meta}>Loading...</p>
    case 'not-found':
      return <NotFound />
    case 'error':
      return (
        <p role="alert" style={styles.meta}>
          Couldn't load this post. Please try again later.
        </p>
      )
    case 'loaded': {
      const { post } = state
      return (
        <article>
          <h1 style={styles.title}>{post.title}</h1>
          {post.published_at && (
            <p style={styles.date}>
              {new Date(post.published_at).toLocaleDateString()}
            </p>
          )}
          <div style={styles.body}>
            <Markdown>{post.body}</Markdown>
          </div>
        </article>
      )
    }
  }
}

function NotFound() {
  return (
    <>
      <h1 style={styles.title}>Post not found</h1>
      <p style={styles.meta}>
        This post doesn't exist or is no longer published.{' '}
        <Link to="/blog" style={styles.navLink}>Back to the blog</Link>
      </p>
    </>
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
    marginBottom: '0.5rem',
    letterSpacing: '0.05em',
  },
  date: {
    fontSize: '0.8rem',
    opacity: 0.5,
    marginBottom: '2rem',
  },
  body: {
    lineHeight: '1.8',
    fontSize: '1.05rem',
  },
  meta: {
    opacity: 0.6,
    fontSize: '0.9rem',
  },
} satisfies Record<string, CSSProperties>
