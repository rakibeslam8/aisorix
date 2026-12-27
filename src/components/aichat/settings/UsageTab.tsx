import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useChatStore } from '@/stores/chatStore';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import {
  fetchMyUsage, formatResetsIn, percentUsed, sessionResetAt, DEFAULT_SESSION_WINDOW_HOURS, type MyUsage,
} from '@/lib/sessionUsage';
import { ProgressBar, SettingsPage, SettingsRow, SettingsSection } from './ui';

const fmt = (n: number) => n.toLocaleString('en-US');

const UsageMeter = ({
  title, resets, used, limit, bn,
}: { title: string; resets: string; used: number; limit: number; bn: boolean }) => {
  const pct = percentUsed(used, limit);
  return (
    <div className="py-5">
      <div className="flex items-baseline justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground">{title}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{resets}</p>
        </div>
        <p className="shrink-0 text-sm text-muted-foreground tabular-nums">{pct}% {bn ? 'ব্যবহৃত' : 'used'}</p>
      </div>
      <div className="mt-3"><ProgressBar percent={pct} tone={pct >= 95 ? 'danger' : 'primary'} /></div>
      <p className="mt-2 text-xs text-muted-foreground tabular-nums">
        {fmt(Math.min(used, limit))} / {fmt(limit)} {bn ? 'টোকেন' : 'tokens'}
      </p>
    </div>
  );
};

const UsageTab = () => {
  const { language, user } = useChatStore();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const bn = language === 'bn';
  const [usage, setUsage] = useState<MyUsage | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadedAt, setLoadedAt] = useState<number>(Date.now());
  const [now, setNow] = useState<number>(Date.now());

  const load = useCallback(async () => {
    if (!isAuthenticated) { setLoading(false); return; }
    setLoading(true);
    try {
      setUsage(await fetchMyUsage(user.plan));
    } catch {
      setUsage(null);
    } finally {
      setLoadedAt(Date.now());
      setNow(Date.now());
      setLoading(false);
    }
  }, [isAuthenticated, user.plan]);

  useEffect(() => { load(); }, [load]);

  // keep the countdowns ticking, refresh the numbers once a minute
  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 30_000);
    const refresh = setInterval(() => { load(); }, 60_000);
    return () => { clearInterval(tick); clearInterval(refresh); };
  }, [load]);

  if (!isAuthenticated) {
    return (
      <SettingsPage title={bn ? 'ব্যবহার' : 'Usage'}>
        <div className="rounded-2xl border border-border bg-card p-6 text-center">
          <Lock className="w-6 h-6 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground mb-4">
            {bn ? 'আপনার ব্যবহারের সীমা দেখতে সাইন ইন করুন।' : 'Sign in to see your usage limits.'}
          </p>
          <Button onClick={() => navigate('/login')}>{bn ? 'সাইন ইন' : 'Sign in'}</Button>
        </div>
      </SettingsPage>
    );
  }

  const monthLimit = user.tokensLimit;
  const monthUsed = usage ? usage.monthUsed : user.tokensUsed;
  const windowHours = usage?.sessionWindowHours ?? DEFAULT_SESSION_WINDOW_HOURS;
  const sessionResets = usage ? sessionResetAt(usage.sessionStartedAt, windowHours) : null;
  const sessionActive = !!usage?.sessionStartedAt && !!sessionResets && new Date(sessionResets).getTime() > now;
  const ago = Math.max(0, Math.round((now - loadedAt) / 60_000));

  return (
    <SettingsPage
      title={bn ? 'ব্যবহার' : 'Usage'}
      description={bn
        ? `আপনার সীমা প্রতি ${windowHours} ঘণ্টায় রিসেট হয়, সাথে মাসিক বরাদ্দ আছে।`
        : `Your limits reset every ${windowHours} hours, on top of a monthly allowance.`}
    >
      <SettingsSection
        title={bn ? 'প্ল্যান ব্যবহারের সীমা' : 'Plan usage limits'}
        aside={<span className="text-xs font-medium uppercase tracking-wide px-2 py-1 rounded-md bg-primary/10 text-primary">{user.plan.replace('_', ' ')}</span>}
      >
        {usage ? (
          <UsageMeter
            bn={bn}
            title={bn ? 'বর্তমান সেশন' : 'Current session'}
            resets={sessionActive
              ? (bn ? `রিসেট হবে ${formatResetsIn(sessionResets, now, true)} পরে` : `Resets in ${formatResetsIn(sessionResets, now)}`)
              : (bn ? 'আপনার পরের মেসেজে শুরু হবে' : 'Starts with your next message')}
            used={sessionActive ? usage.sessionUsed : 0}
            limit={usage.sessionLimit}
          />
        ) : (
          <SettingsRow
            label={bn ? 'বর্তমান সেশন' : 'Current session'}
            description={loading
              ? (bn ? 'লোড হচ্ছে…' : 'Loading…')
              : (bn ? 'সেশন ট্র্যাকিং এখনও চালু হয়নি।' : 'Session tracking is not switched on yet.')}
          />
        )}

        {monthLimit > 0 && (
          <UsageMeter
            bn={bn}
            title={bn ? 'মাসিক বরাদ্দ' : 'Monthly allowance'}
            resets={usage?.monthResetsAt
              ? (bn ? `রিসেট হবে ${new Date(usage.monthResetsAt).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long' })}` : `Resets ${new Date(usage.monthResetsAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`)
              : (bn ? 'প্রতি বিলিং সময়ে রিসেট' : 'Resets each billing period')}
            used={monthUsed}
            limit={monthLimit}
          />
        )}
      </SettingsSection>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span>
          {bn ? 'সর্বশেষ আপডেট: ' : 'Last updated: '}
          {ago < 1 ? (bn ? 'এইমাত্র' : 'just now') : (bn ? `${ago} মিনিট আগে` : `${ago} min ago`)}
        </span>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          aria-label={bn ? 'রিফ্রেশ' : 'Refresh'}
          className="p-1 rounded-md hover:bg-muted hover:text-foreground transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>
    </SettingsPage>
  );
};

export default UsageTab;
