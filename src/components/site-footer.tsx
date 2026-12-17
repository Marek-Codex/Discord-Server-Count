import { readStats } from '@/lib/stats'

export async function SiteFooter() {
  const stats = await readStats()

  return (
    <footer className="site-footer">
      <p className="usage-line">
        Counts generated:{' '}
        <span title={stats?.durable ? 'Stored in Redis' : undefined}>
          {stats ? stats.countsGenerated.toLocaleString() : '--'}
        </span>
      </p>
      <p>
        Created by{' '}
        <a href="https://www.twitch.tv/MarekCodex">MarekCodex</a>
        {' · '}
        <a href="https://github.com/Marek-Codex/Discord-Server-Count">
          Source on GitHub
        </a>
        {' · '}
        <a href="https://ko-fi.com/MarekCodex">Ko-fi</a>
      </p>
      <p className="footer-copy">
        Tiny tools still need fuel. Code, caffeine, spite toward unnecessary
        dashboards, the usual.
      </p>
    </footer>
  )
}
