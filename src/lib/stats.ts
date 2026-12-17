import fs from 'node:fs/promises'
import path from 'node:path'
import { Redis } from '@upstash/redis'
import { getRedisConfig } from '@/lib/config'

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
