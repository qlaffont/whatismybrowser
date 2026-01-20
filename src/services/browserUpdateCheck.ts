import { createServerFn } from '@tanstack/react-start'
import type { UpdateStatus } from '@/types/browserInfo'
import { detectBrowser } from './browserDetection'

interface BrowserData {
  name: string
  version: string
  release_date: string
  release_notes?: string
  status: string
  engine: string
  engine_version: string
}

type BrowsersFyiResponse = Record<string, BrowserData>

const BROWSERS_FYI_API = 'https://www.browsers.fyi/api/'

// Maps detected browser names to browsers.fyi API keys
const BROWSER_NAME_MAP: Record<string, string> = {
  'Chrome': 'chrome',
  'Google Chrome': 'chrome',
  'Firefox': 'firefox',
  'Safari': 'safari',
  'Microsoft Edge': 'edge',
  'Opera': 'opera',
}

// Server-side cache (only exists on server)
let cachedBrowserData: BrowsersFyiResponse | null = null
let cacheTimestamp = 0
const CACHE_DURATION = 1000 * 60 * 60 // 1 hour

// Server function to fetch browser versions
const fetchLatestBrowserVersions = createServerFn({ method: 'GET' })
  .handler(async (): Promise<BrowsersFyiResponse> => {
    const now = Date.now()
    
    // Return cached data if still valid
    if (cachedBrowserData && now - cacheTimestamp < CACHE_DURATION) {
      return cachedBrowserData
    }

    try {
      const response = await fetch(BROWSERS_FYI_API)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json() as BrowsersFyiResponse
      cachedBrowserData = data
      cacheTimestamp = now
      
      return data
    } catch (error) {
      console.error('Failed to fetch browser versions:', error)
      
      // Return cached data even if expired, or empty object
      return cachedBrowserData ?? {}
    }
  })

function compareVersions(current: string, latest: string): number {
  const currentParts = current.split('.').map(Number)
  const latestParts = latest.split('.').map(Number)

  for (let i = 0; i < Math.max(currentParts.length, latestParts.length); i++) {
    const currentPart = currentParts[i] || 0
    const latestPart = latestParts[i] || 0

    if (currentPart < latestPart) return -1
    if (currentPart > latestPart) return 1
  }

  return 0
}

export async function checkBrowserUpdate(): Promise<UpdateStatus> {
  const browser = detectBrowser()
  const browserKey = BROWSER_NAME_MAP[browser.name]

  if (!browserKey) {
    return {
      status: 'unknown',
      currentVersion: browser.version,
      latestVersion: null,
    }
  }

  const browserData = await fetchLatestBrowserVersions()
  const latestBrowserInfo = browserData[browserKey]

  if (!latestBrowserInfo) {
    return {
      status: 'unknown',
      currentVersion: browser.version,
      latestVersion: null,
    }
  }

  // Compare major versions only
  const currentMajor = browser.version.split('.')[0]
  const latestVersion = latestBrowserInfo.version
  const comparison = compareVersions(currentMajor, latestVersion)

  return {
    status: comparison >= 0 ? 'upToDate' : 'outdated',
    currentVersion: browser.version,
    latestVersion,
  }
}
