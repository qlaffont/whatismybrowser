export type Language = 'en' | 'fr'

export const translations = {
  en: {
    title: 'What is My Browser?',
    subtitle: 'Get detailed information about your browser, network, and connection',
    
    // Browser section
    browserInfo: 'Browser Information',
    browserName: 'Browser',
    browserVersion: 'Version',
    browserEngine: 'Engine',
    platform: 'Platform',
    
    // Update section
    updateStatus: 'Update Status',
    upToDate: 'Up to date',
    outdated: 'Outdated',
    unknown: 'Unknown',
    latestVersion: 'Latest version',
    yourVersion: 'Your version',
    updateAvailable: 'An update is available',
    browserUpToDate: 'Your browser is up to date',
    
    // Network section
    networkInfo: 'Network Information',
    ipv4: 'IPv4 Address',
    ipv6: 'IPv6 Address',
    location: 'Location',
    isp: 'ISP',
    timezone: 'Timezone',
    notAvailable: 'Not available',
    
    // NAT section
    natStatus: 'NAT Status',
    natType: 'NAT Type',
    localIp: 'Local IP',
    publicIp: 'Public IP',
    natOpen: 'Open Internet',
    natFullCone: 'Full Cone NAT',
    natRestricted: 'Restricted NAT',
    natPortRestricted: 'Port Restricted NAT',
    natSymmetric: 'Symmetric NAT',
    natUnknown: 'Unknown',
    natDescription: {
      open: 'No NAT detected - direct internet connection',
      fullCone: 'Most permissive NAT - good for P2P connections',
      restricted: 'Moderate restrictions - most applications work fine',
      portRestricted: 'Stricter NAT - some P2P issues possible',
      symmetric: 'Most restrictive NAT - may cause connectivity issues',
      unknown: 'Unable to determine NAT type',
    },
    
    // Loading
    loading: 'Loading...',
    error: 'Error loading data',
    
    // Language toggle
    language: 'Language',
  },
  fr: {
    title: 'Quel est mon navigateur ?',
    subtitle: 'Obtenez des informations détaillées sur votre navigateur, réseau et connexion',
    
    // Browser section
    browserInfo: 'Informations du navigateur',
    browserName: 'Navigateur',
    browserVersion: 'Version',
    browserEngine: 'Moteur',
    platform: 'Plateforme',
    
    // Update section
    updateStatus: 'État de mise à jour',
    upToDate: 'À jour',
    outdated: 'Obsolète',
    unknown: 'Inconnu',
    latestVersion: 'Dernière version',
    yourVersion: 'Votre version',
    updateAvailable: 'Une mise à jour est disponible',
    browserUpToDate: 'Votre navigateur est à jour',
    
    // Network section
    networkInfo: 'Informations réseau',
    ipv4: 'Adresse IPv4',
    ipv6: 'Adresse IPv6',
    location: 'Localisation',
    isp: 'FAI',
    timezone: 'Fuseau horaire',
    notAvailable: 'Non disponible',
    
    // NAT section
    natStatus: 'Statut NAT',
    natType: 'Type de NAT',
    localIp: 'IP locale',
    publicIp: 'IP publique',
    natOpen: 'Internet ouvert',
    natFullCone: 'NAT Full Cone',
    natRestricted: 'NAT restreint',
    natPortRestricted: 'NAT restreint par port',
    natSymmetric: 'NAT symétrique',
    natUnknown: 'Inconnu',
    natDescription: {
      open: 'Pas de NAT détecté - connexion Internet directe',
      fullCone: 'NAT le plus permissif - bon pour les connexions P2P',
      restricted: 'Restrictions modérées - la plupart des applications fonctionnent',
      portRestricted: 'NAT plus strict - problèmes P2P possibles',
      symmetric: 'NAT le plus restrictif - peut causer des problèmes de connectivité',
      unknown: 'Impossible de déterminer le type de NAT',
    },
    
    // Loading
    loading: 'Chargement...',
    error: 'Erreur de chargement',
    
    // Language toggle
    language: 'Langue',
  },
} as const

export type TranslationKey = keyof typeof translations.en

export function getTranslation(lang: Language) {
  return translations[lang]
}
