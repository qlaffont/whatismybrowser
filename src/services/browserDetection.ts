import type { BrowserInfo } from '@/types/browserInfo'

interface NavigatorUAData {
  brands: Array<{ brand: string; version: string }>
  mobile: boolean
  platform: string
}

declare global {
  interface Navigator {
    userAgentData?: NavigatorUAData
  }
}

function detectBrowserFromUserAgent(ua: string): { name: string; version: string } {
  const browsers: Array<{ regex: RegExp; name: string }> = [
    { regex: /Edg\/(\d+[\d.]*)/, name: 'Microsoft Edge' },
    { regex: /OPR\/(\d+[\d.]*)/, name: 'Opera' },
    { regex: /Chrome\/(\d+[\d.]*)/, name: 'Chrome' },
    { regex: /Firefox\/(\d+[\d.]*)/, name: 'Firefox' },
    { regex: /Safari\/(\d+[\d.]*)/, name: 'Safari' },
    { regex: /MSIE (\d+[\d.]*)/, name: 'Internet Explorer' },
    { regex: /Trident.*rv:(\d+[\d.]*)/, name: 'Internet Explorer' },
  ]

  for (const { regex, name } of browsers) {
    const match = ua.match(regex)
    if (match) {
      // For Safari, we need to get the version from Version/X.X
      if (name === 'Safari') {
        const versionMatch = ua.match(/Version\/(\d+[\d.]*)/)
        return { name, version: versionMatch?.[1] ?? match[1] }
      }
      return { name, version: match[1] }
    }
  }

  return { name: 'Unknown', version: 'Unknown' }
}

function detectEngine(ua: string): string {
  if (ua.includes('Gecko/') && ua.includes('Firefox')) return 'Gecko'
  if (ua.includes('AppleWebKit/')) {
    if (ua.includes('Chrome/') || ua.includes('Edg/') || ua.includes('OPR/')) {
      return 'Blink'
    }
    return 'WebKit'
  }
  if (ua.includes('Trident/')) return 'Trident'
  return 'Unknown'
}

function detectPlatform(): string {
  if (typeof navigator === 'undefined') return 'Unknown'
  
  // Try userAgentData first (modern browsers)
  if (navigator.userAgentData?.platform) {
    return navigator.userAgentData.platform
  }

  const ua = navigator.userAgent
  if (ua.includes('Windows')) return 'Windows'
  if (ua.includes('Mac OS')) return 'macOS'
  if (ua.includes('Linux')) return 'Linux'
  if (ua.includes('Android')) return 'Android'
  if (ua.includes('iPhone') || ua.includes('iPad')) return 'iOS'
  
  return navigator.platform || 'Unknown'
}

export function detectBrowser(): BrowserInfo {
  if (typeof navigator === 'undefined') {
    return {
      name: 'Unknown',
      version: 'Unknown',
      engine: 'Unknown',
      platform: 'Unknown',
    }
  }

  const ua = navigator.userAgent

  // Try using userAgentData API for Chromium browsers
  if (navigator.userAgentData?.brands) {
    const brands = navigator.userAgentData.brands
    const chromeBrand = brands.find((b) => 
      b.brand === 'Google Chrome' || 
      b.brand === 'Microsoft Edge' || 
      b.brand === 'Opera'
    )
    
    if (chromeBrand) {
      return {
        name: chromeBrand.brand,
        version: chromeBrand.version,
        engine: 'Blink',
        platform: detectPlatform(),
      }
    }
  }

  // Fallback to user agent parsing
  const { name, version } = detectBrowserFromUserAgent(ua)
  
  return {
    name,
    version,
    engine: detectEngine(ua),
    platform: detectPlatform(),
  }
}
