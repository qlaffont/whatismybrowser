import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { type Language, translations } from '@/locales/translations'

type LanguageContextType = {
  language: Language
  toggleLanguage: () => void
  t: typeof translations.en
}

const LanguageContext = createContext<LanguageContextType | null>(null)

function detectBrowserLanguage(): Language {
  if (typeof navigator === 'undefined') return 'en'
  const browserLang = navigator.language.toLowerCase()
  return browserLang.startsWith('fr') ? 'fr' : 'en'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('en')

  useEffect(() => {
    setLanguage(detectBrowserLanguage())
  }, [])

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'fr' : 'en'))
  }

  const value: LanguageContextType = {
    language,
    toggleLanguage,
    t: translations[language],
  }

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
