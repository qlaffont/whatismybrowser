export interface BrowserInfo {
  name: string
  version: string
  engine: string
  platform: string
}

export interface IPGeolocation {
  ipv4: string | null
  ipv6: string | null
  city: string | null
  region: string | null
  country: string | null
  timezone: string | null
  isp: string | null
}

export type NATType =
  | 'open'
  | 'fullCone'
  | 'restricted'
  | 'portRestricted'
  | 'symmetric'
  | 'unknown'

export interface NATInfo {
  type: NATType
  localIPs: string[]
  publicIP: string | null
}

export type UpdateStatusType = 'upToDate' | 'outdated' | 'unknown'

export interface UpdateStatus {
  status: UpdateStatusType
  currentVersion: string
  latestVersion: string | null
}
