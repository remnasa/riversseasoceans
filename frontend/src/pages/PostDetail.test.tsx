import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import PostDetail from './PostDetail'
import type { Post } from '../api/types'
import { jsonResponse, mockFetchPending, mockFetchResponse } from '../test/fetch'

const post: Post = {
  id: 1,
  title: 'Hello world',
  slug: 'hello-world',
  body: 'This is **my** first post.',
  published_at: '2026-01-15T12:00:00Z',
}

function renderPostDetail(slug = 'hello-world') {
  return render(
    <MemoryRouter initialEntries={[`/blog/${slug}`]}>
      <Routes>
        <Route path="/blog/:slug" element={<PostDetail />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('PostDetail', () => {
  it('shows a loading message while the post is being fetched', () => {
    mockFetchPending()

    renderPostDetail()

    expect(screen.getByRole('status')).toHaveTextContent('Loading...')
  })

  it('shows the post title and renders its Markdown body', async () => {
    const fetchMock = mockFetchResponse(jsonResponse(post))

    renderPostDetail()

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Hello world' }),
    ).toBeInTheDocument()
    // **my** in Markdown becomes <strong>my</strong>
    expect(screen.getByText('my').tagName).toBe('STRONG')
    expect(fetchMock).toHaveBeenCalledWith('/api/posts/hello-world', expect.anything())
  })

  it('shows "Post not found" with a link back to the blog on a 404', async () => {
    mockFetchResponse(jsonResponse({ detail: 'Post not found' }, 404))

    renderPostDetail('no-such-post')

    expect(
      await screen.findByRole('heading', { name: 'Post not found' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to the blog' })).toHaveAttribute(
      'href',
      '/blog',
    )
  })

  it('shows an error instead of loading forever on a server error', async () => {
    mockFetchResponse(jsonResponse({ detail: 'boom' }, 500))

    renderPostDetail()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "Couldn't load this post. Please try again later.",
    )
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
    expect(screen.queryByText('Post not found')).not.toBeInTheDocument()
  })
})
