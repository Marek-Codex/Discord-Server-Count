import type { Metadata } from 'next'
import Image from 'next/image'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { DiscordLogo } from '@/components/discord-logo'
import { SESSION_COOKIE, unsealSession } from '@/lib/session'

export const metadata: Metadata = {
  title: 'Your count · Discord Server Count',
  robots: { index: false, follow: false },
}

export default async function Dashboard() {
  const cookieStore = await cookies()
  const session = unsealSession(cookieStore.get(SESSION_COOKIE)?.value)
  if (!session.result) redirect('/')

  const { user, guildCount } = session.result
  const avatar = user.avatar
    ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128`
    : null

  return (
    <main className="container">
      <div className="content">
        <DiscordLogo />
        <p className="node-label">Access node: resolved</p>
        <h1>Discord Server Count</h1>
        <p className="subtitle">You are in</p>
        <p className="count" aria-live="polite">
          <span className="count-number">{guildCount.toLocaleString()}</span>
          <span>{guildCount === 1 ? 'server' : 'servers'}</span>
        </p>
        <div className="user-card">
          {avatar && (
            <Image
              className="avatar"
              src={avatar}
              width={52}
              height={52}
              alt={`${user.username}'s avatar`}
              unoptimized
            />
          )}
          <div>
            <p className="label">Signed in as</p>
            <p>
              <strong>{user.username}</strong>
            </p>
            <p className="user-id">
              ID: <code>{user.id}</code>
            </p>
          </div>
        </div>
        <a href="/logout" className="btn btn-secondary">
          Log out
        </a>
      </div>
    </main>
  )
}
