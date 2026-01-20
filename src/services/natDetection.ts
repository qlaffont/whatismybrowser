import type { NATInfo, NATType } from '@/types/browserInfo'

const STUN_SERVERS = [
  'stun:stun.l.google.com:19302',
  'stun:stun1.l.google.com:19302',
]

interface CandidateInfo {
  ip: string
  type: 'host' | 'srflx' | 'relay' | 'prflx'
}

function extractIPFromCandidate(candidate: string): CandidateInfo | null {
  // Parse ICE candidate string
  // Format: "candidate:... <ip> <port> typ [host|srflx|relay|prflx] ..."
  
  // Skip .local mDNS candidates (privacy-obfuscated)
  if (candidate.includes('.local')) {
    return null
  }
  
  // Extract candidate type
  const typeMatch = candidate.match(/typ\s+(\w+)/)
  const type = (typeMatch?.[1] as CandidateInfo['type']) || 'host'
  
  // Match IPv4 or IPv6 addresses in ICE candidate
  // The IP comes after "candidate:<foundation> <component> <protocol> <priority>"
  const ipv4Regex = /\s(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\s/
  const ipv6Regex = /\s([0-9a-fA-F:]+:[0-9a-fA-F:]+)\s/
  
  const ipv4Match = candidate.match(ipv4Regex)
  if (ipv4Match) {
    const ip = ipv4Match[1]
    // Skip placeholder IPs
    if (ip === '0.0.0.0') return null
    return { ip, type }
  }
  
  const ipv6Match = candidate.match(ipv6Regex)
  if (ipv6Match) {
    const ip = ipv6Match[1]
    // Skip IPv6 placeholder
    if (ip === '::') return null
    return { ip, type }
  }
  
  return null
}

function isPrivateIP(ip: string): boolean {
  // Check for IPv4
  if (ip.includes('.')) {
    const parts = ip.split('.').map(Number)
    if (parts.length !== 4) return false
    
    // 10.0.0.0/8
    if (parts[0] === 10) return true
    // 172.16.0.0/12
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true
    // 192.168.0.0/16
    if (parts[0] === 192 && parts[1] === 168) return true
    // 127.0.0.0/8 (loopback)
    if (parts[0] === 127) return true
    
    return false
  }
  
  // Check for IPv6 private/local addresses
  if (ip.includes(':')) {
    const lower = ip.toLowerCase()
    // fc00::/7 - Unique local addresses
    if (lower.startsWith('fc') || lower.startsWith('fd')) return true
    // fe80::/10 - Link-local addresses
    if (lower.startsWith('fe80:')) return true
    // ::1 - Loopback
    if (lower === '::1') return true
    
    return false
  }
  
  return false
}

function determineNATType(localIPs: string[], publicIP: string | null): NATType {
  // No public IP detected - unknown state
  if (!publicIP) {
    return 'unknown'
  }
  
  // If we have a public IP in local IPs, no NAT (direct internet connection)
  if (localIPs.some((ip) => ip === publicIP)) {
    return 'open'
  }

  // If we have local IPs that are all private and a different public IP,
  // we're behind NAT
  if (localIPs.length > 0 && localIPs.every(isPrivateIP)) {
    // We can only determine that NAT exists, not the specific type
    // Full NAT type detection requires multiple STUN servers and more complex logic
    return 'restricted'
  }

  // If we have a public IP but no local IPs were detected,
  // modern browsers restrict local IP discovery for privacy
  // But we can still confirm NAT exists since we got a public IP
  if (localIPs.length === 0) {
    return 'restricted'
  }

  return 'unknown'
}

export async function detectNAT(): Promise<NATInfo> {
  if (typeof RTCPeerConnection === 'undefined') {
    return {
      type: 'unknown',
      localIPs: [],
      publicIP: null,
    }
  }

  return new Promise((resolve) => {
    const localIPs: Set<string> = new Set()
    let publicIP: string | null = null
    let resolved = false


    const pc = new RTCPeerConnection({
      iceServers: STUN_SERVERS.map((url) => ({ urls: url })),
    })

    const timeout = setTimeout(() => {
      if (!resolved) {
        resolved = true
        pc.close()
        resolve({
          type: determineNATType(Array.from(localIPs), publicIP),
          localIPs: Array.from(localIPs),
          publicIP,
        })
      }
    }, 5000)

    pc.onicecandidate = (event) => {
      if (!event.candidate) {
        // ICE gathering complete
        if (!resolved) {
          resolved = true
          clearTimeout(timeout)
          pc.close()
          resolve({
            type: determineNATType(Array.from(localIPs), publicIP),
            localIPs: Array.from(localIPs),
            publicIP,
          })
        }
        return
      }

      const candidateStr = event.candidate.candidate
      const candidateInfo = extractIPFromCandidate(candidateStr)
      
      if (candidateInfo) {
        // host = local network interface
        // srflx = server reflexive (public IP via STUN)
        // relay = relayed via TURN server
        if (candidateInfo.type === 'host') {
          localIPs.add(candidateInfo.ip)
        } else if (candidateInfo.type === 'srflx') {
          // This is the public IP as seen by the STUN server
          publicIP = candidateInfo.ip
        }
      }
    }

    pc.onicegatheringstatechange = () => {
      if (pc.iceGatheringState === 'complete' && !resolved) {
        resolved = true
        clearTimeout(timeout)
        pc.close()
        resolve({
          type: determineNATType(Array.from(localIPs), publicIP),
          localIPs: Array.from(localIPs),
          publicIP,
        })
      }
    }

    // Create a data channel to trigger ICE gathering
    pc.createDataChannel('')
    
    pc.createOffer()
      .then((offer) => pc.setLocalDescription(offer))
      .catch(() => {
        if (!resolved) {
          resolved = true
          clearTimeout(timeout)
          pc.close()
          resolve({
            type: 'unknown',
            localIPs: [],
            publicIP: null,
          })
        }
      })
  })
}
