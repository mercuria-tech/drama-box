import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import {I18nManager} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import en from './locales/en.json';
import fa from './locales/fa.json';
import tr from './locales/tr.json';
import ar from './locales/ar.json';

const resources = {
  en: {translation: en},
  fa: {translation: fa},
  tr: {translation: tr},
  ar: {translation: ar},
};

// Get saved language or default to English
AsyncStorage.getItem('userLanguage').then(language => {
  const lang = language || 'en';
  const isRTL = lang === 'fa' || lang === 'ar';

  if (I18nManager.isRTL !== isRTL) {
    I18nManager.forceRTL(isRTL);
    // Note: App restart required for RTL changes
  }
});

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en', // Default language
    fallbackLng: 'en',
    compatibilityJSON: 'v3',
    interpolation: {
      escapeValue: false,
    },
  });

export const changeLanguage = async (language: string) => {
  await AsyncStorage.setItem('userLanguage', language);
  const isRTL = language === 'fa' || language === 'ar';
  
  if (I18nManager.isRTL !== isRTL) {
    I18nManager.forceRTL(isRTL);
  }
  
  await i18n.changeLanguage(language);
};

export default i18n;

