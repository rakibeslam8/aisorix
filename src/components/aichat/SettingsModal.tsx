import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Settings, 
  User, 
  CreditCard, 
  Receipt,
  Bug, 
  HelpCircle, 
  FileText,
  ChevronRight,
  Sparkles,
  Gauge
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useChatStore } from '@/stores/chatStore';
import { translations } from '@/lib/translations';
import { useIsMobile } from '@/hooks/use-mobile';

// Import tab components
import GeneralTab from './settings/GeneralTab';
import ProfileTab from './settings/ProfileTab';
import PlansTokensTab from './settings/PlansTokensTab';
import ReportBugTab from './settings/ReportBugTab';
import HelpCenterTab from './settings/HelpCenterTab';
import TermsTab from './settings/TermsTab';
import SubscriptionTab from './settings/SubscriptionTab';
import PaymentHistoryTab from './settings/PaymentHistoryTab';
import UsageTab from './settings/UsageTab';

export type TabId = 'general' | 'usage' | 'profile' | 'plans' | 'subscription' | 'payment' | 'bug' | 'help' | 'terms';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: TabId;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, initialTab }) => {
  const { language } = useChatStore();
  const t = translations[language as keyof typeof translations] || translations.en;
  const [activeTab, setActiveTab] = useState<TabId | null>(initialTab || null);
  const isMobile = useIsMobile();

  React.useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  const accountTabs: { id: TabId; label: string; icon: typeof Settings }[] = [
    { id: 'general', label: t.general, icon: Sparkles },
    { id: 'usage', label: language === 'bn' ? 'ব্যবহার' : 'Usage', icon: Gauge },
    { id: 'plans', label: t.plansAndTokens, icon: CreditCard },
    { id: 'subscription', label: 'Subscription', icon: Receipt },
    { id: 'payment', label: 'Payment History', icon: Receipt },
    { id: 'profile', label: t.profile, icon: User },
  ];

  const supportTabs: { id: TabId; label: string; icon: typeof Settings }[] = [
    { id: 'bug', label: t.reportBug, icon: Bug },
    { id: 'help', label: t.helpCenter, icon: HelpCircle },
    { id: 'terms', label: t.termsOfUse, icon: FileText },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'general':
        return <GeneralTab />;
      case 'usage':
        return <UsageTab />;
      case 'profile':
        return <ProfileTab />;
      case 'plans':
        return <PlansTokensTab />;
      case 'subscription':
        return <SubscriptionTab />;
      case 'payment':
        return <PaymentHistoryTab />;
      case 'bug':
        return <ReportBugTab />;
      case 'help':
        return <HelpCenterTab />;
      case 'terms':
        return <TermsTab />;
      default:
        return null;
    }
  };

  const renderTabButton = (tab: { id: TabId; label: string; icon: typeof Settings }) => {
    const Icon = tab.icon;
    return (
      <button
        key={tab.id}
        onClick={() => setActiveTab(tab.id)}
        className="w-full flex items-center gap-3 py-3.5 text-left group border-b border-border/70 last:border-b-0"
      >
        <Icon className="w-5 h-5 text-muted-foreground flex-shrink-0" />
        <span className="flex-1 text-[15px] text-foreground">{tab.label}</span>
        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
      </button>
    );
  };

  if (!isOpen) return null;

  // Mobile: full screen, list -> page
  if (isMobile) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-background z-[100] flex flex-col"
        >
          <div className="flex items-center justify-between px-4 h-14 shrink-0">
            {activeTab ? (
              <button onClick={() => setActiveTab(null)} className="flex items-center gap-1 text-foreground -ml-1">
                <ChevronRight className="w-5 h-5 rotate-180" />
                <span className="text-[15px]">{t.settings}</span>
              </button>
            ) : (
              <h2 className="chat-serif text-2xl text-foreground">{t.settings}</h2>
            )}
            <button
              onClick={onClose}
              aria-label="Close"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            <AnimatePresence mode="wait">
              {activeTab ? (
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.15 }}
                  className="px-4 pb-8 pt-2"
                >
                  {renderContent()}
                </motion.div>
              ) : (
                <motion.div
                  key="menu"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.15 }}
                  className="px-4 pb-8 pt-2 space-y-7"
                >
                  <div>{accountTabs.map(renderTabButton)}</div>
                  <div>
                    <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                      {language === 'bn' ? 'সহায়তা' : 'Help & support'}
                    </h3>
                    <div>{supportTabs.map(renderTabButton)}</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  // Desktop: left nav + page
  const NavItem = ({ tab }: { tab: { id: TabId; label: string; icon: typeof Settings } }) => {
    const Icon = tab.icon;
    const isActive = (activeTab ?? 'general') === tab.id;
    return (
      <button
        onClick={() => setActiveTab(tab.id)}
        className={cn(
          'w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors text-left',
          isActive ? 'bg-muted text-foreground font-medium' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
        )}
      >
        <Icon className="w-4 h-4 flex-shrink-0" />
        <span className="truncate">{tab.label}</span>
      </button>
    );
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px] z-[100] flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 8 }}
          transition={{ duration: 0.15 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-background rounded-2xl border border-border shadow-2xl w-full max-w-4xl h-[80vh] flex overflow-hidden"
        >
          <nav className="w-60 border-r border-border flex-shrink-0 flex flex-col">
            <h2 className="chat-serif text-2xl text-foreground px-6 pt-6 pb-4">{t.settings}</h2>
            <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-5">
              <div className="space-y-0.5">
                {accountTabs.map((tab) => <NavItem key={tab.id} tab={tab} />)}
              </div>
              <div>
                <p className="px-3 mb-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground/80">
                  {language === 'bn' ? 'সহায়তা' : 'Help & support'}
                </p>
                <div className="space-y-0.5">
                  {supportTabs.map((tab) => <NavItem key={tab.id} tab={tab} />)}
                </div>
              </div>
            </div>
          </nav>

          <div className="flex-1 flex flex-col min-h-0 relative">
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors z-10"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex-1 overflow-y-auto px-8 py-8 sm:px-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab || 'general'}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.12 }}
                >
                  {activeTab ? renderContent() : <GeneralTab />}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default SettingsModal;
