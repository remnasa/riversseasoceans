import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import BlogList from './BlogList'
import type { PostSummary } from '../api/types'
import { jsonResponse, mockFetchPending, mockFetchResponse } from '../test/fetch'

const posts: PostSummary[] = [
  {
    id: 1,
    title: 'First post',
    slug: 'first-post',
    body: 'Hello',
    published_at: '2026-01-15T12:00:00Z',
  },
  {
    id: 2,
    title: 'Second post',
    slug: 'second-post',
    body: 'Again',
    published_at: null,
  },
]

function renderBlogList() {
  return render(
    <MemoryRouter initialEntries={['/blog']}>
      <Routes>
        <Route path="/blog" element={<BlogList />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('BlogList', () => {
  it('shows a loading message while posts are being fetched', () => {
    mockFetchPending()

    renderBlogList()

    expect(screen.getByRole('status')).toHaveTextContent('Loading...')
  })

  it('lists each post as a link to its page', async () => {
    const fetchMock = mockFetchResponse(jsonResponse(posts))

    renderBlogList()

    const first = await screen.findByRole('link', { name: 'First post' })
    expect(first).toHaveAttribute('href', '/blog/first-post')
    expect(screen.getByRole('link', { name: 'Second post' })).toHaveAttribute(
      'href',
      '/blog/second-post',
    )
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('/api/posts', expect.anything())
  })

  it('says "No posts yet" only when the API returns an empty list', async () => {
    mockFetchResponse(jsonResponse([]))

    renderBlogList()

    expect(await screen.findByText('No posts yet.')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows an error, not "No posts yet", when the API fails', async () => {
    mockFetchResponse(jsonResponse({ detail: 'boom' }, 500))

    renderBlogList()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "Couldn't load posts. Please try again later.",
    )
    expect(screen.queryByText('No posts yet.')).not.toBeInTheDocument()
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
  })

  it('shows an error when the network request itself fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'))

    renderBlogList()

    expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't load posts.")
    expect(screen.queryByText('No posts yet.')).not.toBeInTheDocument()
  })
})
