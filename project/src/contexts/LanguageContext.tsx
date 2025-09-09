import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'et';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  showToast: (message: string) => void;
  toast: { message: string; visible: boolean } | null;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Translation dictionary
const translations = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.explore': 'Explore',
    'nav.voice': 'Voice',
    'nav.notifications': 'Notifications',
    'nav.messages': 'Messages',
    
    // Settings
    'settings.title': 'Settings',
    'settings.language': 'Language',
    'settings.language.description': 'Choose your preferred language',
    'settings.signOut': 'Sign Out',
    
    // Language options
    'language.english': 'English',
    'language.estonian': 'Estonian',
    'language.changed.english': 'Language changed to English',
    'language.changed.estonian': 'Language changed to Estonian',
    
    // Dashboard
    'dashboard.title': 'Voice Rooms',
    'dashboard.search': 'Search rooms...',
    'dashboard.createRoom': 'Create Room',
    'dashboard.noRooms': 'No voice rooms available',
    'dashboard.noRoomsDescription': 'Be the first to create a voice room and start a conversation!',
    'dashboard.createFirst': 'Create Your First Room',
    
    // Room
    'room.participants': 'participants',
    'room.speaking': 'speaking',
    'room.live': 'Live',
    'room.by': 'by',
    
    // Common
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.close': 'Close'
  },
  et: {
    // Navigation
    'nav.home': 'Avaleht',
    'nav.explore': 'Avasta',
    'nav.voice': 'Hääl',
    'nav.notifications': 'Teated',
    'nav.messages': 'Sõnumid',
    
    // Settings
    'settings.title': 'Seaded',
    'settings.language': 'Keel',
    'settings.language.description': 'Vali oma eelistatud keel',
    'settings.signOut': 'Logi välja',
    
    // Language options
    'language.english': 'Inglise keel',
    'language.estonian': 'Eesti keel',
    'language.changed.english': 'Keel muudetud inglise keeleks',
    'language.changed.estonian': 'Keel muudetud eesti keeleks',
    
    // Dashboard
    'dashboard.title': 'Häälruumid',
    'dashboard.search': 'Otsi ruume...',
    'dashboard.createRoom': 'Loo ruum',
    'dashboard.noRooms': 'Häälruume pole saadaval',
    'dashboard.noRoomsDescription': 'Ole esimene, kes loob häälruumi ja alustab vestlust!',
    'dashboard.createFirst': 'Loo oma esimene ruum',
    
    // Room
    'room.participants': 'osalejat',
    'room.speaking': 'räägib',
    'room.live': 'Otse',
    'room.by': 'autor',
    
    // Common
    'common.cancel': 'Tühista',
    'common.save': 'Salvesta',
    'common.close': 'Sulge'
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('en');
  const [toast, setToast] = useState<{ message: string; visible: boolean } | null>(null);

  useEffect(() => {
    // Load language from localStorage on mount
    const savedLanguage = localStorage.getItem('rumelix-language') as Language;
    if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'et')) {
      setLanguageState(savedLanguage);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('rumelix-language', lang);
    
    // Show confirmation toast
    const toastMessage = lang === 'en' 
      ? translations.en['language.changed.english']
      : translations.et['language.changed.estonian'];
    
    showToast(toastMessage);
  };

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations['en']] || key;
  };

  const showToast = (message: string) => {
    setToast({ message, visible: true });
    
    // Auto-hide toast after 3 seconds
    setTimeout(() => {
      setToast(prev => prev ? { ...prev, visible: false } : null);
      setTimeout(() => setToast(null), 300); // Remove after fade out
    }, 3000);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, showToast, toast }}>
      {children}
    </LanguageContext.Provider>
  );
};