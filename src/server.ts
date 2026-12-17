import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { Redis } from '@upstash/redis'

// --- Config ---

const discordKeys = [
  'DISCORD_CLIENT_ID',
  'DISCORD_CLIENT_SECRET',
  'DISCORD_REDIRECT_URI',
] as const

export function getDiscordConfig() {
  if (discordKeys.some((key) => !process.env[key])) return null

  return {
    clientId: process.env.DISCORD_CLIENT_ID!,
    clientSecret: process.env.DISCORD_CLIENT_SECRET!,
    redirectUri: process.env.DISCORD_REDIRECT_URI!,
  }
}

export type DiscordConfig = NonNullable<ReturnType<typeof getDiscordConfig>>

function getSessionSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET must be configured in production')
  }
  return 'development-only-session-secret-change-me'
}

function getRedisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN
  return url && token ? { url, token } : null
}

// --- Discord OAuth ---

const API = 'https://discord.com/api/v10'

export type DiscordUser = {
  avatar: string | null
  id: string
  username: string
}

async function discordFetch<T>(path: string, token: string): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) {
    throw new Error(`Discord API request failed with ${response.status}`)
  }
  return response.json() as Promise<T>
}

export function createDiscordLoginUrl(config: DiscordConfig, state: string) {
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: 'code',
    scope: 'identify guilds',
    state,
    prompt: 'consent',
  })
  return `https://discord.com/oauth2/authorize?${params}`
}

export async function exchangeDiscordCode(
  config: DiscordConfig,
  code: string,
) {
  const response = await fetch(`${API}/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      grant_type: 'authorization_code',
      code,
      redirect_uri: config.redirectUri,
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) {
    throw new Error(`Discord token exchange failed with ${response.status}`)
  }
  return response.json() as Promise<{
    access_token: string
    expires_in: number
  }>
}

export async function getDiscordAccount(token: string) {
  const [user, guilds] = await Promise.all([
    discordFetch<DiscordUser>('/users/@me', token),
    discordFetch<unknown[]>('/users/@me/guilds?limit=200', token),
  ])
  return { user, guildCount: guilds.length }
}

// --- Encrypted Session Cookies ---

export const SESSION_COOKIE = 'dsc_session'

export type SessionResult = {
  guildCount: number
  user: DiscordUser
}

export type AppSession = {
  oauthState?: string
  result?: SessionResult
}

type CookiePayload = {
  httpOnly: boolean
  maxAge: number
  name: string
  path: string
  sameSite: 'lax'
  secure: boolean
  value: string
}

const baseCookieOptions = {
  httpOnly: true,
  path: '/',
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
}

function key() {
  return crypto.createHash('sha256').update(getSessionSecret()).digest()
}

export function sealSession(session: AppSession) {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', key(), iv)
  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(session), 'utf8'),
    cipher.final(),
  ])
  return [
    iv.toString('base64url'),
    cipher.getAuthTag().toString('base64url'),
    encrypted.toString('base64url'),
  ].join('.')
}

export function unsealSession(value?: string): AppSession {
  if (!value) return {}
  try {
    const [iv, tag, data] = value.split('.')
    if (!iv || !tag || !data) return {}
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      key(),
      Buffer.from(iv, 'base64url'),
    )
    decipher.setAuthTag(Buffer.from(tag, 'base64url'))
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(data, 'base64url')),
      decipher.final(),
    ])
    return JSON.parse(decrypted.toString('utf8')) as AppSession
  } catch {
    return {}
  }
}

export function sessionCookie(
  session: AppSession,
  maxAge = 60 * 60 * 24,
): CookiePayload {
  return {
    ...baseCookieOptions,
    maxAge,
    name: SESSION_COOKIE,
    value: sealSession(session),
  }
}

export function expiredSessionCookie(): CookiePayload {
  return {
    ...baseCookieOptions,
    maxAge: 0,
    name: SESSION_COOKIE,
    value: '',
  }
}

// --- Aggregate Stats ---

const statsKey = 'discord-server-count:counts-generated'
const statsPath = path.join(process.cwd(), 'data', 'stats.json')
type Stats = { countsGenerated: number; durable: boolean }
let redis: Redis | null | undefined

function getRedis() {
  if (redis !== undefined) return redis
  const config = getRedisConfig()
  redis = config ? new Redis(config) : null
  return redis
}

export async function readStats(): Promise<Stats | null> {
  const client = getRedis()
  if (client) {
    try {
      const count = Number(await client.get(statsKey))
      return {
        countsGenerated: Number.isFinite(count) ? count : 0,
        durable: true,
      }
    } catch (error) {
      console.warn('Unable to read Redis stats:', error)
      return null
    }
  }
  try {
    const value = JSON.parse(await fs.readFile(statsPath, 'utf8')) as {
      countsGenerated?: number
    }
    return {
      countsGenerated: Number.isInteger(value.countsGenerated)
        ? value.countsGenerated!
        : 0,
      durable: false,
    }
  } catch {
    return { countsGenerated: 0, durable: false }
  }
}

export async function incrementCount(): Promise<Stats | null> {
  const client = getRedis()
  if (client) {
    try {
      return { countsGenerated: await client.incr(statsKey), durable: true }
    } catch (error) {
      console.warn('Unable to increment Redis stats:', error)
      return null
    }
  }
  const stats = (await readStats()) ?? { countsGenerated: 0, durable: false }
  stats.countsGenerated += 1
  try {
    await fs.mkdir(path.dirname(statsPath), { recursive: true })
    await fs.writeFile(
      statsPath,
      JSON.stringify({ countsGenerated: stats.countsGenerated }, null, 2),
    )
  } catch (error) {
    console.warn('Unable to persist local stats:', error)
  }
  return stats
}
