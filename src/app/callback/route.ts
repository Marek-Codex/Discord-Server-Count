import crypto from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { getDiscordConfig } from '@/lib/config'
import { exchangeDiscordCode, getDiscordAccount } from '@/lib/discord'
import {
  expiredSessionCookie,
  SESSION_COOKIE,
  sessionCookie,
  unsealSession,
} from '@/lib/session'
import { incrementCount } from '@/lib/stats'

function safeEqual(a: string, b: string) {
  const bufA = Buffer.from(a, 'utf8')
  const bufB = Buffer.from(b, 'utf8')
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB)
}

function redirectWithClearedCookie(url: URL) {
  const response = NextResponse.redirect(url)
  response.cookies.set(expiredSessionCookie())
  return response
}

export async function GET(request: NextRequest) {
  const config = getDiscordConfig()
  if (!config) return NextResponse.redirect(new URL('/?error=config', request.url))

  const code = request.nextUrl.searchParams.get('code')
  const state = request.nextUrl.searchParams.get('state')
  const session = unsealSession(request.cookies.get(SESSION_COOKIE)?.value)
  if (
    !code ||
    !state ||
    !session.oauthState ||
    !safeEqual(state, session.oauthState)
  ) {
    return redirectWithClearedCookie(new URL('/?error=state', request.url))
  }

  try {
    const token = await exchangeDiscordCode(config, code)
    const result = await getDiscordAccount(token.access_token)
    await incrementCount()
    const response = NextResponse.redirect(new URL('/dashboard', request.url))
    response.cookies.set(sessionCookie({ result }))
    return response
  } catch (error) {
    console.error('Discord callback failed:', error)
    return redirectWithClearedCookie(new URL('/?error=auth', request.url))
  }
}
