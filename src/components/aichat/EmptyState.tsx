import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Lightbulb, MessageSquare, Code, PenLine } from 'lucide-react';
import sorixLogo from '@/assets/logo.svg';
import { useChatStore } from '@/stores/chatStore';

interface EmptyStateProps {
  userName: string;
  /** The composer is rendered in the middle of the page, like Claude's new-chat screen. */
  children?: React.ReactNode;
  onPickPrompt?: (prompt: string) => void;
}

const greetingFor = (hour: number, bn: boolean) => {
  if (hour < 5) return bn ? 'শুভ রাত্রি' : 'Late night';
  if (hour < 12) return bn ? 'শুভ সকাল' : 'Good morning';
  if (hour < 17) return bn ? 'শুভ অপরাহ্ন' : 'Good afternoon';
  if (hour < 21) return bn ? 'শুভ সন্ধ্যা' : 'Good evening';
  return bn ? 'শুভ রাত্রি' : 'Good evening';
};

const EmptyState = ({ userName, children, onPickPrompt }: EmptyStateProps) => {
  const language = useChatStore((s) => s.language);
  const isBn = language === 'bn';

  const suggestions = [
    { icon: Code, label: isBn ? 'কোড' : 'Code', prompt: isBn ? 'একটি React কম্পোনেন্ট লিখতে সাহায্য করুন' : 'Help me write a React component' },
    { icon: MessageSquare, label: isBn ? 'শিখুন' : 'Learn', prompt: isBn ? 'কোয়ান্টাম কম্পিউটিং সহজভাবে ব্যাখ্যা করুন' : 'Explain quantum computing simply' },
    { icon: Lightbulb, label: isBn ? 'আইডিয়া' : 'Brainstorm', prompt: isBn ? 'AI-তে স্টার্টআপ আইডিয়া দিন' : 'Give me startup ideas in AI' },
    { icon: PenLine, label: isBn ? 'লিখুন' : 'Write', prompt: isBn ? 'মহাকাশ নিয়ে একটি ছোট গল্প লিখুন' : 'Write a short story about space' },
    { icon: Sparkles, label: isBn ? 'আপনার পছন্দ' : 'Surprise me', prompt: isBn ? 'আমাকে একটি মজার তথ্য বলুন' : 'Tell me something fascinating I probably do not know' },
  ];

  const hello = greetingFor(new Date().getHours(), isBn);

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 pb-10 sm:pb-16 min-h-0">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-center gap-3 sm:gap-4 mb-7 sm:mb-9 text-center"
      >
        <img src={sorixLogo} alt="" className="w-9 h-9 sm:w-11 sm:h-11 object-contain shrink-0" />
        <h1 className="chat-serif text-[28px] sm:text-[40px] leading-tight tracking-tight text-foreground">
          {hello}, <span className="text-primary">{userName}</span>
        </h1>
      </motion.div>

      <div className="w-full max-w-3xl">{children}</div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="mt-5 flex flex-wrap items-center justify-center gap-2 max-w-3xl"
      >
        {suggestions.map(({ icon: Icon, label, prompt }) => (
          <button
            key={label}
            type="button"
            onClick={() => onPickPrompt?.(prompt)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-border/80 bg-transparent text-sm text-muted-foreground hover:text-foreground hover:bg-card hover:border-primary/40 transition-colors"
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </motion.div>
    </div>
  );
};

export default EmptyState;
