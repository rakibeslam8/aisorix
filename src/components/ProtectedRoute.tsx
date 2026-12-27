import { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useChatStore, applyPlanLimits, getPlanTokenLimit, type UserPlan } from "@/stores/chatStore";
import { supabase } from "@/integrations/supabase/client";
import { useChatSync } from "@/hooks/useChatSync";
import { isSubscriptionCurrent } from "@/lib/subscriptionStatus";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { setUser, setUserPlan, user: storeUser } = useChatStore();
  const location = useLocation();

  // Cross-device sync
  useChatSync(user?.id || null);

  useEffect(() => {
    const loadUserProfile = async () => {
      if (!user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, avatar_url")
        .eq("user_id", user.id)
        .single();

      const { data: subscription } = await supabase
        .from("subscriptions")
        .select("plan_id, status, tokens_used, current_period_end")
        .eq("user_id", user.id)
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      const paid = subscription && isSubscriptionCurrent(subscription) ? subscription : null;
      const actualPlan: UserPlan = paid?.plan_id as UserPlan || 'free';
      const dbTokensUsed = typeof (subscription as any)?.tokens_used === 'number' ? (subscription as any).tokens_used : storeUser.tokensUsed;


      setUser({
        id: user.id,
        name: profile?.full_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "User",
        email: user.email || "",
        avatar: profile?.avatar_url || undefined,
        plan: actualPlan,
        tokensUsed: dbTokensUsed,
        tokensLimit: getPlanTokenLimit(actualPlan),
      });
    };

    if (isAuthenticated) {
      loadUserProfile();
    }
  }, [user, isAuthenticated, setUser, setUserPlan]);

  // Limits edited in Admin > Settings > Limits (falls back silently to the built-in numbers).
  useEffect(() => {
    if (!user?.id) return;
    const rpc = (supabase as unknown as { rpc: (fn: string) => Promise<{ data: unknown; error: unknown }> }).rpc.bind(supabase);
    rpc("get_public_plan_limits").then(({ data, error }) => {
      if (error || !applyPlanLimits(data)) return;
      const store = useChatStore.getState();
      store.setUser({ ...store.user });
    }).catch(() => { /* keep built-in limits */ });
  }, [user?.id]);

  // Realtime: instantly reflect admin-driven plan/status changes
  useEffect(() => {
    if (!user?.id) return;
    const uid = user.id;
    const refresh = async () => {
      const { data: subscription } = await supabase
        .from("subscriptions")
        .select("plan_id, status, tokens_used, current_period_end")
        .eq("user_id", uid)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      const isActive = isSubscriptionCurrent(subscription as any);
      const actualPlan: UserPlan = isActive
        ? ((subscription?.plan_id as UserPlan) || "free")
        : "free";
      const current = useChatStore.getState().user;
      setUserPlan(actualPlan);
      setUser({
        ...current,
        plan: actualPlan,
        tokensUsed: (subscription as any)?.tokens_used ?? current.tokensUsed,
        tokensLimit: getPlanTokenLimit(actualPlan),
      });
    };
    const channel = supabase
      .channel(`subscription-${uid}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "subscriptions", filter: `user_id=eq.${uid}` },
        () => { refresh(); }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user?.id, setUser, setUserPlan]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    const from = location.pathname + location.search + location.hash;
    return <Navigate to="/login" replace state={{ from }} />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;