import type { IPGeolocation } from '@/types/browserInfo'

interface IPAPIResponse {
  ip: string
  version: string
  city: string
  region: string
  country_name: string
  timezone: string
  org: string
  error?: boolean
  reason?: string
}

export async function fetchIPGeolocation(): Promise<IPGeolocation> {
  try {
    const response = await fetch('https://ipapi.co/json/')
    
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`)
    }

    const data: IPAPIResponse = await response.json()

    if (data.error) {
      throw new Error(data.reason ?? 'API error')
    }

    const isIPv6 = data.version === 'IPv6' || data.ip.includes(':')

    return {
      ipv4: isIPv6 ? null : data.ip,
      ipv6: isIPv6 ? data.ip : null,
      city: data.city || null,
      region: data.region || null,
      country: data.country_name || null,
      timezone: data.timezone || null,
      isp: data.org || null,
    }
  } catch (error) {
    console.error('Failed to fetch IP geolocation:', error)
    return {
      ipv4: null,
      ipv6: null,
      city: null,
      region: null,
      country: null,
      timezone: null,
      isp: null,
    }
  }
}
