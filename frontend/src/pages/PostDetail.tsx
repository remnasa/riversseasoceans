import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import Markdown from 'react-markdown'
import { NotFoundError } from '../api/client'
import { fetchPost } from '../api/posts'
import type { Post } from '../api/types'
import styles from './PostDetail.module.css'

type PageState =
  | { status: 'loading' }
  | { status: 'not-found' }
  | { status: 'error' }
  | { status: 'loaded'; post: Post }

export default function PostDetail() {
  const { slug } = useParams()

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <nav className={styles.nav}>
          <Link to="/blog" className={styles.navLink}>← Blog</Link>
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
      return <p role="status" className={styles.meta}>Loading...</p>
    case 'not-found':
      return <NotFound />
    case 'error':
      return (
        <p role="alert" className={styles.meta}>
          Couldn't load this post. Please try again later.
        </p>
      )
    case 'loaded': {
      const { post } = state
      return (
        <article>
          <h1 className={styles.title}>{post.title}</h1>
          {post.published_at && (
            <p className={styles.date}>
              {new Date(post.published_at).toLocaleDateString()}
            </p>
          )}
          <div className={styles.body}>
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
      <h1 className={styles.title}>Post not found</h1>
      <p className={styles.meta}>
        This post doesn't exist or is no longer published.
      </p>
      {/* Kept out of the muted paragraph above so the link stays full contrast. */}
      <p>
        <Link to="/blog" className={styles.navLink}>Back to the blog</Link>
      </p>
    </>
  )
}
