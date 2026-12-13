import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { fetchHealth } from '../api/health'
import styles from './Home.module.css'

export default function Home() {
  const [status, setStatus] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    fetchHealth(controller.signal)
      .then((health) => {
        if (!controller.signal.aborted) setStatus(health)
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error')
      })

    return () => controller.abort()
  }, [])

  return (
    <main className={styles.main}>
      <div className={styles.card}>
        <h1 className={styles.title}>Rivers · Seas · Oceans</h1>
        <p className={styles.subtitle}>
          A personal learning platform and portfolio.
        </p>
        <nav className={styles.nav}>
          <Link to="/blog" className={styles.link}>Blog</Link>
        </nav>
        {status && (
          <p className={styles.status}>
            api: {status}
          </p>
        )}
      </div>
    </main>
  )
}
