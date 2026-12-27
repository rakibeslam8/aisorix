import React, { useState } from "react";
import { useChatStore } from "@/stores/chatStore";
import { useAIChat } from "@/hooks/useAIChat";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";
import ModelSelector from "./ModelSelector";
import EmptyState from "./EmptyState";
import SettingsModal from "./SettingsModal";
import UpgradePlanModal from "./UpgradePlanModal";
import GuestLimitModal from "@/components/auth/GuestLimitModal";
import { useGuestSession } from "@/hooks/useGuestSession";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { Settings, LogOut, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ModelIcon } from "./ModelIcons";
interface ChatAreaProps {
  onOpenVoiceMode?: () => void;
}

const ChatArea = ({ onOpenVoiceMode }: ChatAreaProps) => {
  const { activeChatId, chats, user, selectedModel, models } = useChatStore();
  const { sendMessage, isStreaming, error, stopStreaming } = useAIChat();
  const { user: authUser, signOut } = useAuth();
  const { isGuest, isGuestLimitReached } = useGuestSession(!!authUser);
  const navigate = useNavigate();
  const [showSettings, setShowSettings] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showGuestModal, setShowGuestModal] = useState(false);
  // Derive messages from active chat
  const messages = chats.find((c) => c.id === activeChatId)?.messages || [];
  const isPaidUser = user.plan !== "free";
  const currentModel = models.find((m) => m.id === selectedModel) || models[0];
  const handleSend = async (content: string) => {
    if (isGuest && isGuestLimitReached) {
      setShowGuestModal(true);
      return;
    }
    // Check token limit before sending
    if (!isGuest && user.tokensUsed >= user.tokensLimit && user.tokensLimit > 0) {
      setShowUpgradeModal(true);
      return;
    }
    await sendMessage(content);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };
  const showEmptyState = !activeChatId || messages.length === 0;
  const [prefill, setPrefill] = useState<{ text: string; nonce: number } | null>(null);
  const pickPrompt = (text: string) => setPrefill({ text, nonce: Date.now() });

  const composer = (
    <ChatInput
      onSend={handleSend}
      disabled={isStreaming}
      onOpenVoiceMode={onOpenVoiceMode}
      onStop={stopStreaming}
      prefill={prefill}
    />
  );

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-background overflow-hidden">
      {/* Header: quiet, borderless, like Claude */}
      <header className="hidden md:flex items-center justify-between py-2.5 px-4 shrink-0">
        <div className="w-10" />
        <div className="flex items-center gap-2">
          <ModelSelector />
        </div>
        <button
          onClick={() => navigate("/agent")}
          title="Sorix Agent"
          className="h-10 w-10 flex items-center justify-center rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <Bot className="h-5 w-5" />
        </button>
      </header>

      {showEmptyState ? (
        <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
          <EmptyState userName={user.name.split(" ")[0]} onPickPrompt={pickPrompt}>
            {error && (
              <div className="mb-3 px-4 py-2 text-sm rounded-xl bg-destructive/10 text-destructive">{error}</div>
            )}
            {composer}
          </EmptyState>
        </div>
      ) : (
        <>
          <div className="flex-1 flex flex-col min-h-0 w-full overflow-hidden relative">
            <MessageList />
            {/* soft fade so text slides under the composer */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-background to-transparent" />
          </div>
          {error && (
            <div className="mx-auto w-full max-w-3xl px-4 mb-2 shrink-0">
              <div className="px-4 py-2 text-sm rounded-xl bg-destructive/10 text-destructive">{error}</div>
            </div>
          )}
          <div className="shrink-0 bg-background z-20 pb-2 sm:pb-3 pt-1">{composer}</div>
        </>
      )}

      {/* Settings Modal */}
      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
      {/* Upgrade Plan Modal - shown when token limit reached */}
      <UpgradePlanModal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} />
      {/* Guest Limit Modal - shown when guest exhausts free trial */}
      <GuestLimitModal isOpen={showGuestModal} onClose={() => setShowGuestModal(false)} />
    </div>
  );
};

export default ChatArea;
