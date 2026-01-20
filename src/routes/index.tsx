import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { Globe, Monitor, RefreshCw, Wifi, Shield } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { LanguageToggle } from '@/components/LanguageToggle'
import { useLanguage } from '@/contexts/LanguageContext'

import { detectBrowser } from '@/services/browserDetection'
import { fetchIPGeolocation } from '@/services/ipGeolocation'
import { checkBrowserUpdate } from '@/services/browserUpdateCheck'
import { detectNAT } from '@/services/natDetection'

import type { BrowserInfo, IPGeolocation, UpdateStatus, NATInfo } from '@/types/browserInfo'

export const Route = createFileRoute('/')({ component: Dashboard })

function Dashboard() {
  const { t } = useLanguage()
  
  const [browserInfo, setBrowserInfo] = useState<BrowserInfo | null>(null)
  const [ipInfo, setIpInfo] = useState<IPGeolocation | null>(null)
  const [updateStatus, setUpdateStatus] = useState<UpdateStatus | null>(null)
  const [natInfo, setNatInfo] = useState<NATInfo | null>(null)
  
  const [loadingIP, setLoadingIP] = useState(true)
  const [loadingNAT, setLoadingNAT] = useState(true)

  useEffect(() => {
    // Sync operations
    setBrowserInfo(detectBrowser())

    // Async operations
    checkBrowserUpdate().then((status) => {
      setUpdateStatus(status)
    })

    fetchIPGeolocation().then((data) => {
      setIpInfo(data)
      setLoadingIP(false)
    })

    detectNAT().then((data) => {
      setNatInfo(data)
      setLoadingNAT(false)
    })
  }, [])

  const getNATTypeLabel = (type: NATInfo['type']) => {
    const labels = {
      open: t.natOpen,
      fullCone: t.natFullCone,
      restricted: t.natRestricted,
      portRestricted: t.natPortRestricted,
      symmetric: t.natSymmetric,
      unknown: t.natUnknown,
    }
    return labels[type]
  }

  const getNATDescription = (type: NATInfo['type']) => {
    return t.natDescription[type]
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Globe className="h-6 w-6" />
          <span className="font-semibold">{t.title}</span>
        </div>
        <LanguageToggle />
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto p-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">{t.title}</h1>
          <p className="text-muted-foreground">{t.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Browser Info Card */}
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <Monitor className="h-5 w-5" />
                {t.browserInfo}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-3">
              {browserInfo ? (
                <>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.browserName}</p>
                    <p className="text-lg font-medium">{browserInfo.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.browserVersion}</p>
                    <p className="text-lg font-medium">{browserInfo.version}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.browserEngine}</p>
                    <p className="text-lg font-medium">{browserInfo.engine}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.platform}</p>
                    <p className="text-lg font-medium">{browserInfo.platform}</p>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Update Status Card */}
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <RefreshCw className="h-5 w-5" />
                {t.updateStatus}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-3">
              {updateStatus ? (
                <>
                  <div>
                    <Badge
                      variant={
                        updateStatus.status === 'upToDate'
                          ? 'success'
                          : updateStatus.status === 'outdated'
                          ? 'warning'
                          : 'secondary'
                      }
                      className="text-sm px-3 py-1"
                    >
                      {updateStatus.status === 'upToDate'
                        ? t.upToDate
                        : updateStatus.status === 'outdated'
                        ? t.outdated
                        : t.unknown}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.yourVersion}</p>
                    <p className="text-lg font-medium">{updateStatus.currentVersion}</p>
                  </div>
                  {updateStatus.latestVersion && (
                    <div>
                      <p className="text-sm text-muted-foreground">{t.latestVersion}</p>
                      <p className="text-lg font-medium">{updateStatus.latestVersion}</p>
                    </div>
                  )}
                  <p className="text-sm text-muted-foreground mt-2">
                    {updateStatus.status === 'upToDate'
                      ? t.browserUpToDate
                      : updateStatus.status === 'outdated'
                      ? t.updateAvailable
                      : ''}
                  </p>
                </>
              ) : (
                <div className="space-y-3">
                  <Skeleton className="h-8 w-24 mx-auto" />
                  <Skeleton className="h-12 w-full" />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Network Info Card */}
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <Wifi className="h-5 w-5" />
                {t.networkInfo}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-3">
              {loadingIP ? (
                <div className="space-y-3">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : ipInfo ? (
                <>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.ipv4}</p>
                    <p className="text-lg font-medium font-mono">
                      {ipInfo.ipv4 ?? t.notAvailable}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.ipv6}</p>
                    <p className="text-lg font-medium font-mono break-all">
                      {ipInfo.ipv6 ?? t.notAvailable}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.location}</p>
                    <p className="text-lg font-medium">
                      {ipInfo.city && ipInfo.country
                        ? `${ipInfo.city}, ${ipInfo.country}`
                        : t.notAvailable}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.isp}</p>
                    <p className="text-lg font-medium">{ipInfo.isp ?? t.notAvailable}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.timezone}</p>
                    <p className="text-lg font-medium">{ipInfo.timezone ?? t.notAvailable}</p>
                  </div>
                </>
              ) : (
                <p className="text-muted-foreground">{t.error}</p>
              )}
            </CardContent>
          </Card>

          {/* NAT Status Card */}
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <Shield className="h-5 w-5" />
                {t.natStatus}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-3">
              {loadingNAT ? (
                <div className="space-y-3">
                  <Skeleton className="h-8 w-32 mx-auto" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : natInfo ? (
                <>
                  <div>
                    <Badge
                      variant={
                        natInfo.type === 'open'
                          ? 'success'
                          : natInfo.type === 'unknown'
                          ? 'secondary'
                          : 'warning'
                      }
                      className="text-sm px-3 py-1"
                    >
                      {getNATTypeLabel(natInfo.type)}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {getNATDescription(natInfo.type)}
                  </p>
                  {natInfo.localIPs.length > 0 && (
                    <div>
                      <p className="text-sm text-muted-foreground">{t.localIp}</p>
                      <p className="text-lg font-medium font-mono">
                        {natInfo.localIPs.join(', ')}
                      </p>
                    </div>
                  )}
                  {natInfo.publicIP && (
                    <div>
                      <p className="text-sm text-muted-foreground">{t.publicIp}</p>
                      <p className="text-lg font-medium font-mono">{natInfo.publicIP}</p>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-muted-foreground">{t.error}</p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
