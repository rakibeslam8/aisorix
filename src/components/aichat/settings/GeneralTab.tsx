import React from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useChatStore } from '@/stores/chatStore';
import { translations } from '@/lib/translations';
import { Segmented, SettingsPage, SettingsRow, SettingsSection } from './ui';

const GeneralTab = () => {
  const { theme, setTheme, language, setLanguage } = useChatStore();
  const t = translations[language as keyof typeof translations] || translations.en;
  const bn = language === 'bn';

  const handleThemeChange = (value: 'system' | 'light' | 'dark') => {
    if (value === 'system') {
      setTheme(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    } else {
      setTheme(value);
    }
  };

  return (
    <SettingsPage title={t.general} description={t.generalDesc}>
      <SettingsSection title={t.appearance}>
        <SettingsRow label={bn ? 'থিম' : 'Theme'} description={t.manageLookAndFeel}>
          <Segmented
            value={theme === 'dark' ? 'dark' : 'light'}
            onChange={(v) => handleThemeChange(v)}
            options={[
              { id: 'light', label: t.light, icon: Sun },
              { id: 'dark', label: t.dark, icon: Moon },
            ]}
          />
        </SettingsRow>
        <SettingsRow
          label={bn ? 'সিস্টেম থিম' : 'Match system'}
          description={bn ? 'আপনার ডিভাইসের সেটিং অনুযায়ী এখনই সেট করুন' : 'Apply your device setting right now'}
        >
          <button
            type="button"
            onClick={() => handleThemeChange('system')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors"
          >
            <Monitor className="w-4 h-4" /> {t.system}
          </button>
        </SettingsRow>
      </SettingsSection>

      <SettingsSection title={t.languagePreferences}>
        <SettingsRow label={bn ? 'ভাষা' : 'Language'} description={bn ? 'আপনার পছন্দের ভাষা নির্বাচন করুন' : 'Choose your preferred language'}>
          <Segmented
            value={language === 'bn' ? 'bn' : 'en'}
            onChange={(v) => setLanguage(v)}
            options={[{ id: 'en', label: 'English' }, { id: 'bn', label: 'বাংলা' }]}
          />
        </SettingsRow>
      </SettingsSection>
    </SettingsPage>
  );
};

export default GeneralTab;
