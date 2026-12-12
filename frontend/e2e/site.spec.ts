import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const posts = [
  {
    id: 1,
    title: 'Hello world',
    slug: 'hello-world',
    body: 'My **first** post. Read more on [the Vite site](https://vite.dev).',
    published_at: '2026-01-15T12:00:00Z',
  },
  {
    id: 2,
    title: 'A second post',
    slug: 'a-second-post',
    body: 'More words.',
    published_at: null,
  },
]

/**
 * Answer the site's API calls inside the browser, so these tests don't
 * need the FastAPI backend or a database.
 */
async function mockApi(page: Page) {
  await page.route('**/api/health', (route) =>
    route.fulfill({ json: { status: 'ok' } }),
  )
  await page.route('**/api/posts', (route) => route.fulfill({ json: posts }))
  await page.route('**/api/posts/*', (route) => {
    const url = new URL(route.request().url())
    const slug = decodeURIComponent(url.pathname.split('/').pop() ?? '')
    const post = posts.find((p) => p.slug === slug)
    if (post) {
      return route.fulfill({ json: post })
    }
    return route.fulfill({ status: 404, json: { detail: 'Post not found' } })
  })
}

/** Run the axe accessibility checker on the current page. */
async function expectNoAccessibilityViolations(page: Page) {
  const results = await new AxeBuilder({ page }).analyze()
  // Comparing to [] makes a failure print every violation axe found.
  expect(results.violations).toEqual([])
}

test.beforeEach(async ({ page }) => {
  await mockApi(page)
})

test('home page shows the site title and a link to the blog', async ({ page }) => {
  await page.goto('/')

  await expect(
    page.getByRole('heading', { level: 1, name: 'Rivers · Seas · Oceans' }),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: 'Blog' })).toBeVisible()
  await expect(page.getByText('api: ok')).toBeVisible()

  await expectNoAccessibilityViolations(page)
})

test('blog page lists the posts', async ({ page }) => {
  await page.goto('/blog')

  await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Hello world' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'A second post' })).toBeVisible()

  await expectNoAccessibilityViolations(page)
})

test('post page shows the post rendered from Markdown', async ({ page }) => {
  await page.goto('/blog/hello-world')

  await expect(
    page.getByRole('heading', { level: 1, name: 'Hello world' }),
  ).toBeVisible()
  await expect(page.locator('strong', { hasText: 'first' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'the Vite site' })).toBeVisible()

  await expectNoAccessibilityViolations(page)
})

test('clicking a post in the list opens it', async ({ page }) => {
  await page.goto('/blog')

  await page.getByRole('link', { name: 'Hello world' }).click()

  await expect(page).toHaveURL('/blog/hello-world')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Hello world' }),
  ).toBeVisible()
})

test('an unknown post shows "Post not found"', async ({ page }) => {
  await page.goto('/blog/no-such-post')

  await expect(page.getByRole('heading', { name: 'Post not found' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Back to the blog' })).toBeVisible()

  await expectNoAccessibilityViolations(page)
})
