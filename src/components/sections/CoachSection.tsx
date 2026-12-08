import { useEffect, useRef, useState, type FormEvent } from 'react';
import { RotateCcw, Send } from 'lucide-react';
import type { DealerRecord, PortalMeta } from '../../types/dealer';
import { generateCoachAnswer } from '../../utils/calculations';
import { SectionHeading } from '../PortalPrimitives';

interface CoachSectionProps {
  dealer: DealerRecord;
  meta: PortalMeta;
}

interface ChatMessage {
  id: string;
  role: 'coach' | 'user';
  paragraphs: string[];
}

const QUICK_PROMPTS = [
  { label: "Today's focus", query: 'focus' },
  { label: 'Next growth tier', query: 'growth' },
  { label: 'PP gap', query: 'pp' },
  { label: 'Payout', query: 'payout' },
  { label: 'Milestones', query: 'milestones' },
  { label: 'Miles & Smiles', query: 'miles' },
];

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'coach',
  paragraphs: [
    'Ask about target gaps, growth tiers, premium product, payouts, weekly milestones, or Miles & Smiles.',
  ],
};

export function CoachSection({ dealer, meta }: CoachSectionProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages([INITIAL_MESSAGE]);
  }, [dealer.k.code]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  function askQuestion(queryText: string, displayLabel?: string) {
    const trimmed = queryText.trim();
    if (!trimmed) return;
    const reply = generateCoachAnswer(trimmed, dealer, meta);
    const ts = Date.now();
    setMessages((prev) => [
      ...prev,
      { id: `u-${ts}`, role: 'user', paragraphs: [displayLabel || trimmed] },
      { id: `c-${ts}`, role: 'coach', paragraphs: reply },
    ]);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    askQuestion(input);
    setInput('');
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        title="AI Coach"
        subtitle="Offline guidance grounded strictly in the logged-in dealer's KPIs"
        action={
          messages.length > 1 ? (
            <button
              type="button"
              onClick={() => setMessages([INITIAL_MESSAGE])}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B1526] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset conversation</span>
            </button>
          ) : null
        }
      />

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
        {/* Interactive Quick-Prompt Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2.5">
            Quick topics
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((item) => (
              <button
                key={item.query}
                type="button"
                onClick={() => askQuestion(item.query, item.label)}
                className="h-9 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#0066A1] hover:text-[#0066A1] dark:hover:border-[#38A3E5] dark:hover:text-[#38A3E5] transition-colors cursor-pointer whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Conversation Transcript */}
        <div
          ref={scrollRef}
          className="h-[340px] sm:h-[380px] overflow-y-auto p-5 sm:p-6 space-y-4"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-xl px-4 py-3 text-sm leading-relaxed space-y-2 ${
                  msg.role === 'user'
                    ? 'bg-[#0066A1] dark:bg-[#0B7EC2] text-white'
                    : 'bg-slate-100 dark:bg-slate-800/90 text-[#0B1526] dark:text-[#F3F6FA]'
                }`}
              >
                {msg.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Prompt Composer */}
        <form
          onSubmit={handleSubmit}
          className="p-4 sm:p-5 border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/30"
        >
          <div className="flex items-center gap-3">
            <input
              type="text"
              autoComplete="off"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about target gap, next growth tier, PP, payouts, milestones, or Miles & Smiles..."
              aria-label="Ask AI Coach"
              className="flex-1 h-11 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-[#0B1526] dark:text-[#F3F6FA] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0066A1] dark:focus:border-[#38A3E5]"
            />
            <button
              type="submit"
              className="h-11 px-5 rounded-xl bg-[#0066A1] hover:bg-[#005587] dark:bg-[#0B7EC2] dark:hover:bg-[#1991D6] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Ask Coach</span>
              <Send className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
            This is a local rule-based coach; it does not send dealer data to an online AI service.
          </p>
        </form>
      </div>
    </div>
  );
}
