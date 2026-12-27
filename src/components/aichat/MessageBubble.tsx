import React, { useState, useCallback, memo, useEffect, useRef } from 'react';
import {
  Copy, Check, RotateCcw, Share, Volume2, Pencil, Pause, Loader2
} from 'lucide-react';
import { useTtsPlayback } from '@/hooks/useTtsPlayback';
import copy from 'copy-to-clipboard';
import { motion } from 'framer-motion';
import MarkdownRenderer from './MarkdownRenderer';
import ExportDropdown from './ExportDropdown';
import SourcesWidget from './SourcesWidget';
import { useChatStore, type Message } from '@/stores/chatStore';
import { cn } from '@/lib/utils';
import { ModelIcon } from './ModelIcons';
import { useIsMobile } from '@/hooks/use-mobile';

const EMOJI_REACTIONS = [
  { emoji: '👍', label: 'Good', key: 'thumbsup' },
  { emoji: '👎', label: 'Bad', key: 'thumbsdown' },
  { emoji: '❤️', label: 'Love', key: 'heart' },
  { emoji: '🔥', label: 'Fire', key: 'fire' },
  { emoji: '😊', label: 'Nice', key: 'smile' },
];

const ThinkingSection = memo(({ isActive }: { isActive: boolean }) => {
  const [elapsed, setElapsed] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const startTimeRef = useRef<number>(Date.now());
  const language = useChatStore(s => s.language);
  const bn = language === 'bn';

  useEffect(() => {
    if (!isActive) { setElapsed(0); return; }
    startTimeRef.current = Date.now();
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTimeRef.current) / 100) / 10);
    }, 100);
    return () => clearInterval(interval);
  }, [isActive]);

  if (!isActive) return null;

  return (
    <div className="mt-1">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted/80 hover:bg-muted transition-colors text-sm"
      >
        <span className="text-muted-foreground font-medium">
          {expanded ? (bn ? 'চিন্তা লুকান' : 'Hide thinking') : (bn ? 'চিন্তা দেখান' : 'Show thinking')}
        </span>
        <svg className={cn("w-3.5 h-3.5 text-muted-foreground transition-transform duration-200", expanded && "rotate-180")} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {expanded && (
        <div className="mt-2 pl-3 border-l-2 border-muted-foreground/20 text-sm text-muted-foreground">
          <span>{bn ? 'আপনার প্রশ্ন বিশ্লেষণ করা হচ্ছে...' : 'Analyzing your query...'}</span>
          <span className="ml-2 font-mono tabular-nums">{elapsed.toFixed(1)}s</span>
        </div>
      )}
    </div>
  );
});

ThinkingSection.displayName = 'ThinkingSection';

interface MessageBubbleProps {
  message: Message;
  isStreaming: boolean;
  isLast: boolean;
  onEditAndResend?: (messageId: string, newContent: string) => void;
}

const MessageBubble = memo(({ message, isStreaming, isLast, onEditAndResend }: MessageBubbleProps) => {
  const theme = useChatStore(s => s.theme);
  const openShareModal = useChatStore(s => s.openShareModal);
  const activeChatId = useChatStore(s => s.activeChatId);
  const chats = useChatStore(s => s.chats);
  const selectedModel = useChatStore(s => s.selectedModel);
  const models = useChatStore(s => s.models);
  const language = useChatStore(s => s.language);
  const bn = language === 'bn';

  const isMobile = useIsMobile();

  const [copied, setCopied] = useState(false);
  const [selectedReactions, setSelectedReactions] = useState<Set<string>>(new Set());
  const [showActions, setShowActions] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  
  const messageModelId = message.modelId || selectedModel;
  const messageModelName = message.modelName || models.find(m => m.id === messageModelId)?.name || 'Sorix AI';

  const handleReaction = useCallback((key: string) => {
    setSelectedReactions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(key)) newSet.delete(key);
      else newSet.add(key);
      return newSet;
    });
  }, []);
  
  const isUser = message.role === 'user';
  const isAssistant = message.role === 'assistant';
  const currentMessages = chats.find(c => c.id === activeChatId)?.messages || [];
  
  const handleCopy = useCallback(() => {
    copy(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [message.content]);

  const handleEdit = useCallback(() => {
    setIsEditing(true);
    setEditContent(message.content);
  }, [message.content]);

  const handleCancelEdit = useCallback(() => {
    setIsEditing(false);
    setEditContent(message.content);
  }, [message.content]);

  const Wrapper: any = isMobile ? 'div' : motion.div;
  const wrapperProps = isMobile ? {} : {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.2, ease: 'easeOut' },
  };
  
  return (
    <Wrapper
      {...wrapperProps}
      className={cn(
        'group relative w-full',
        isUser ? 'pt-4 pb-2 sm:pt-6' : 'py-3 sm:py-4'
      )}
      onMouseEnter={() => !isUser && setShowActions(true)}
      onMouseLeave={() => !isUser && setShowActions(false)}
    >
      <div className="max-w-3xl mx-auto px-3 sm:px-4">
        {isUser ? (
          <div className="flex flex-col items-start gap-0">
            <div className="relative max-w-full sm:max-w-[92%]">
              {isEditing ? (
                <div className="flex flex-col gap-2">
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full min-w-[200px] px-3.5 py-2.5 rounded-2xl bg-muted border border-border text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
                    rows={3}
                    autoFocus
                  />
                  <div className="flex justify-end gap-2">
                    <button onClick={handleCancelEdit} className="px-3 py-1.5 text-xs rounded-lg border border-border hover:bg-muted transition-colors">
                      {bn ? 'বাতিল' : 'Cancel'}
                    </button>
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setShowActions(false);
                        if (onEditAndResend && editContent.trim()) {
                          onEditAndResend(message.id, editContent.trim());
                        }
                      }}
                      className="px-3 py-1.5 text-xs rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                    >
                      {bn ? 'সংরক্ষণ ও পাঠান' : 'Save & Send'}
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => setShowActions(prev => !prev)}
                  className={cn(
                    'px-4 sm:px-5 py-3 rounded-2xl cursor-pointer select-none border border-border/60',
                    'bg-secondary/70 text-foreground'
                  )}
                >
                  <p className="whitespace-pre-wrap break-words leading-relaxed text-[16px]">{message.content}</p>
                  
                  {message.attachments && message.attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {message.attachments.map((att, index) => (
                        att.type === 'image' && att.url && (
                          <img key={index} src={att.url} alt="Attachment" className="max-w-[200px] sm:max-w-[250px] max-h-[200px] sm:max-h-[250px] rounded-xl cursor-pointer hover:opacity-90 transition-opacity" />
                        )
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {showActions && !isEditing && (
              <div className="flex items-center gap-0.5 pt-1">
                <ActionButton onClick={handleEdit} tooltip={bn ? 'সম্পাদনা' : 'Edit'} theme={theme}>
                  <Pencil className="w-4 h-4" />
                </ActionButton>
                <ActionButton onClick={handleCopy} active={copied} activeColor="text-green-500" tooltip={bn ? 'কপি' : 'Copy'} theme={theme}>
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </ActionButton>
              </div>
            )}
          </div>
        ) : (
          <div className="flex gap-3 sm:gap-4">
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <span className="w-5 h-5 rounded-full flex items-center justify-center overflow-hidden shrink-0">
                  <ModelIcon modelId={messageModelId} modelName={messageModelName} size="xs" showGlow={false} theme={theme} />
                </span>
                <span className="text-xs font-medium">{messageModelName}</span>
                {isStreaming && isLast && message.content && (
                  <span className="text-xs text-primary">{bn ? 'লিখছে…' : 'Writing…'}</span>
                )}
              </div>
              
              <div className="text-foreground chat-serif">
                {message.content ? (
                  <MarkdownRenderer content={message.content} />
                ) : (
                  isStreaming && isLast && <ThinkingSection isActive={true} />
                )}
                {isStreaming && isLast && message.content && (
                  <span className="inline-block w-[3px] h-5 ml-0.5 bg-primary rounded-sm align-middle animate-[pulse_0.8s_ease-in-out_infinite]" />
                )}
                {!isStreaming && <ReadingHighlight messageId={message.id} />}
              </div>

              
              {message.citations && message.citations.length > 0 && !isStreaming && (
                <SourcesWidget citations={message.citations} theme={theme} />
              )}
              
              {message.content && !isStreaming && (
                <div className={cn("flex items-center gap-0.5 pt-2 transition-opacity duration-150", (showActions || isMobile || isLast) ? "opacity-100" : "opacity-0")}>
                  <ActionButton onClick={handleCopy} active={copied} activeColor="text-green-500" tooltip={bn ? 'কপি' : 'Copy'} theme={theme}>
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </ActionButton>
                  
                  <ReadAloudButton id={message.id} text={message.content} bn={bn} theme={theme} />

                  
                  <div className="relative">
                    <button
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      className={cn('p-2 rounded-lg transition-all duration-150 text-muted-foreground', 'hover:bg-secondary hover:text-foreground', selectedReactions.size > 0 && 'text-primary')}
                      title={bn ? 'প্রতিক্রিয়া' : 'React'}
                    >
                      {selectedReactions.size > 0 ? (
                        <span className="text-base leading-none">{EMOJI_REACTIONS.find(r => selectedReactions.has(r.key))?.emoji || '😊'}</span>
                      ) : (
                        <span className="text-base leading-none">😊</span>
                      )}
                    </button>
                    
                    {showEmojiPicker && (
                      <div className={cn('absolute bottom-full left-0 mb-2 flex items-center gap-1 px-2 py-1.5 rounded-xl shadow-lg z-50', theme === 'dark' ? 'bg-card border border-border' : 'bg-white border border-border shadow-md')}>
                        {EMOJI_REACTIONS.map((reaction) => (
                          <button
                            key={reaction.key}
                            onClick={() => handleReaction(reaction.key)}
                            className={cn('p-1.5 rounded-lg transition-all duration-150 hover:scale-110 text-lg', selectedReactions.has(reaction.key) ? 'bg-primary/20 scale-110' : 'hover:bg-muted')}
                            title={reaction.label}
                          >
                            {reaction.emoji}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  {selectedReactions.size > 0 && (
                    <div className="flex items-center gap-0.5 ml-1 px-2 py-1 rounded-full bg-muted/50">
                      {EMOJI_REACTIONS.filter(r => selectedReactions.has(r.key)).map(reaction => (
                        <span key={reaction.key} className="text-sm">{reaction.emoji}</span>
                      ))}
                    </div>
                  )}
                  
                  <ActionButton onClick={() => {}} tooltip={bn ? 'পুনরায় তৈরি করুন' : 'Regenerate'} theme={theme}>
                    <RotateCcw className="w-4 h-4" />
                  </ActionButton>
                  
                  <ExportDropdown message={message} theme={theme} />
                  
                  <ActionButton onClick={() => openShareModal(message.id)} tooltip={bn ? 'শেয়ার' : 'Share'} theme={theme}>
                    <Share className="w-4 h-4" />
                  </ActionButton>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Wrapper>
  );
});

interface ActionButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  tooltip: string;
  active?: boolean;
  activeColor?: string;
  theme: 'light' | 'dark';
}

const ActionButton = memo(({ onClick, children, tooltip, active, activeColor, theme }: ActionButtonProps) => (
  <button
    onClick={onClick}
    className={cn('p-2 rounded-lg transition-all duration-150', 'text-muted-foreground', 'hover:bg-secondary hover:text-foreground', active && activeColor)}
    title={tooltip}
  >
    {children}
  </button>
));

ActionButton.displayName = 'ActionButton';
MessageBubble.displayName = 'MessageBubble';

const ReadAloudButton = memo(({ id, text, bn, theme }: { id: string; text: string; bn: boolean; theme: 'light' | 'dark' }) => {
  const activeId = useTtsPlayback(s => s.activeId);
  const status = useTtsPlayback(s => s.status);
  const toggle = useTtsPlayback(s => s.toggle);
  const isActive = activeId === id;
  const loading = isActive && status === 'loading';
  const playing = isActive && status === 'playing';
  return (
    <button
      onClick={() => toggle(id, text)}
      className={cn(
        'p-2 rounded-lg transition-all duration-150',
        'text-muted-foreground hover:bg-secondary hover:text-foreground',
        isActive && 'text-primary bg-primary/10 hover:bg-primary/15'
      )}
      title={bn ? (playing ? 'বিরতি' : 'জোরে পড়ুন') : (playing ? 'Pause' : 'Read aloud')}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : playing ? <Pause className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
    </button>
  );
});
ReadAloudButton.displayName = 'ReadAloudButton';

const ReadingHighlight = memo(({ messageId }: { messageId: string }) => {
  const activeId = useTtsPlayback(s => s.activeId);
  const words = useTtsPlayback(s => s.words);
  const activeWordIndex = useTtsPlayback(s => s.activeWordIndex);
  const wrapRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (activeId !== messageId) return;
    activeRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [activeId, messageId, activeWordIndex]);

  if (activeId !== messageId || words.length === 0) return null;

  return (
    <div ref={wrapRef} className="mt-3 p-3 rounded-xl border border-primary/30 bg-primary/5">
      <div className="text-[10px] uppercase tracking-wider font-semibold text-primary mb-1.5 flex items-center gap-1.5">
        <Volume2 className="w-3 h-3" /> Reading aloud
      </div>
      <p className="text-[14px] leading-relaxed flex flex-wrap gap-x-0 max-h-40 overflow-y-auto">
        {words.map((w, i) => {
          const isActive = i === activeWordIndex;
          const isPast = i < activeWordIndex;
          return (
            <span
              key={i}
              ref={isActive ? activeRef : undefined}
              className={cn(
                'transition-colors duration-100 px-0.5 rounded',
                isActive && 'bg-primary/25 text-primary font-semibold',
                !isActive && isPast && 'text-muted-foreground/70',
                !isActive && !isPast && 'text-foreground/90'
              )}
            >
              {w.text}{' '}
            </span>
          );
        })}
      </p>
    </div>
  );
});
ReadingHighlight.displayName = 'ReadingHighlight';

export default MessageBubble;

