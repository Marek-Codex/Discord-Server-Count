import Image from 'next/image'
import { cookies } from 'next/headers'
import { SESSION_COOKIE, unsealSession } from '@/server'
import { InfoDialog } from './client'

const errors: Record<string, string> = {
  auth: 'Discord could not complete the sign-in. Please try again.',
  config: 'Discord login is temporarily unavailable.',
  state: 'That sign-in expired. Please start again.',
}

function DiscordLogo() {
  return (
    <div className="logo" aria-hidden="true">
      <svg width="64" height="64" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.317 4.37a19.8 19.8 0 0 0-4.885-1.515.08.08 0 0 0-.079.037c-.211.375-.445.865-.608 1.25a19.3 19.3 0 0 0-5.487 0 12.6 12.6 0 0 0-.618-1.25.08.08 0 0 0-.078-.037A19.7 19.7 0 0 0 3.677 4.37a.07.07 0 0 0-.032.028C.533 9.046-.319 13.58.1 18.058a.08.08 0 0 0 .031.056c2.053 1.508 4.041 2.423 5.993 3.03a.08.08 0 0 0 .084-.028c.462-.63.874-1.296 1.226-1.994a.08.08 0 0 0-.042-.106 12 12 0 0 1-1.872-.892.08.08 0 0 1-.008-.128l.372-.291a.07.07 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.061 0a.07.07 0 0 1 .079.009c.12.099.246.198.373.292a.08.08 0 0 1-.007.128 12.3 12.3 0 0 1-1.873.891.08.08 0 0 0-.041.107c.36.698.772 1.363 1.225 1.993a.08.08 0 0 0 .084.029c1.961-.607 3.95-1.522 6.002-3.03a.08.08 0 0 0 .032-.055c.5-5.177-.838-9.674-3.549-13.66a.06.06 0 0 0-.031-.029ZM8.02 15.33c-1.183 0-2.157-1.086-2.157-2.419s.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42 0 1.332-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.086-2.157-2.419s.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42 0 1.332-.946 2.418-2.157 2.418Z" />
      </svg>
    </div>
  )
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const cookieStore = await cookies()
  const session = unsealSession(cookieStore.get(SESSION_COOKIE)?.value)

  if (session.result) {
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

  const { error } = await searchParams

  return (
    <main className="container">
      <div className="content">
        <DiscordLogo />
        <p className="node-label">Access node: Discord guild count</p>
        <h1>Discord Server Count</h1>
        <p className="subtitle">
          Link Discord. Count your servers. Leave the rest of the
          dashboard-industrial complex alone.
        </p>
        {error && errors[error] && (
          <p className="inline-error" role="alert">
            {errors[error]}
          </p>
        )}
        <a href="/login" className="btn btn-discord">
          Log into Discord
        </a>
        <InfoDialog />
      </div>
    </main>
  )
}
