import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  Send,
  Trash2,
  ArrowRight,
  Bot,
  User,
  Info,
} from 'lucide-react';
import { generateAssistantReply, SUGGESTED_PROMPTS } from '../utils/assistantEngine';
import { StatusBadge } from '../components/StatusBadge';

function renderBoldText(text) {
  const parts = String(text).split(/(\*\*.*?\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-[#102447]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function AssistantPage({
  profile,
  evaluations,
  completedDeadlines,
  lang,
  t,
  onOpenOpportunity,
}) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);

  const displayedMessages = [
    {
      id: 'welcome',
      role: 'assistant',
      text: t.assistant.welcomeMessage,
      bullets: [],
    },
    ...messages,
  ];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendQuery = (rawText) => {
    const query = (rawText ?? input).trim();
    if (!query || isTyping) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: query,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Short friendly local processing delay for natural chat feel
    setTimeout(() => {
      const reply = generateAssistantReply({
        query,
        profile,
        evaluations,
        completedDeadlines,
        lang,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: 'assistant',
          text: reply.text,
          bullets: reply.bullets || [],
        },
      ]);
      setIsTyping(false);
    }, 320);
  };

  const handleClear = () => {
    setMessages([]);
  };

  const prompts = SUGGESTED_PROMPTS[lang] || SUGGESTED_PROMPTS.en;

  return (
    <div className="space-y-4 animate-page-enter">
      {/* Disclaimer Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#14B8A6]/30 bg-[#E6F9F6]/70 px-4 py-3 text-xs text-[#0F4C46]">
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 shrink-0 text-[#0F766E]" />
          <span>{t.assistant.localBadge}</span>
        </div>
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#0F766E]/25 bg-white px-2.5 py-1 text-[11px] font-bold text-[#0F766E] transition hover:bg-[#0F766E] hover:text-white"
        >
          <Trash2 className="h-3.5 w-3.5" />
          {t.actions.clearChat}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Chat Window */}
        <section className="fb-card flex h-[560px] flex-col overflow-hidden rounded-2xl lg:col-span-8">
          {/* Chat Header */}
          <div className="flex items-center justify-between border-b border-slate-100 bg-[#102447] px-5 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14B8A6]/20 text-[#5EEAD4]">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold">{t.pages.assistantTitle}</h2>
                <p className="text-[11px] text-slate-300">
                  {lang === 'ta'
                    ? 'உங்கள் சேமித்த சுயவிவரத்துடன் இணைக்கப்பட்டுள்ளது'
                    : `Connected to local profile: ${profile.fullName || 'Demo Student'}`}
                </p>
              </div>
            </div>
            <StatusBadge variant="teal">Local Demo</StatusBadge>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto bg-[#F5F7FA]/60 p-4 sm:p-5">
            {displayedMessages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      isUser
                        ? 'bg-[#102447] text-white'
                        : 'bg-[#E6F9F6] text-[#0F766E]'
                    }`}
                  >
                    {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </div>

                  <div
                    className={`max-w-[85%] space-y-2.5 rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-xs sm:text-sm ${
                      isUser
                        ? 'rounded-tr-sm bg-[#102447] text-white'
                        : 'rounded-tl-sm border border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <p>{isUser ? msg.text : renderBoldText(msg.text)}</p>

                    {!isUser && msg.bullets && msg.bullets.length > 0 && (
                      <div className="space-y-2 pt-1">
                        {msg.bullets.map((bullet, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl border border-slate-100 bg-[#F5F7FA] p-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#102447]">
                                {bullet.title}
                              </span>
                              <span className="text-[11px] font-bold text-[#0F766E]">
                                {bullet.meta}
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] text-slate-600">
                              {bullet.detail}
                            </p>
                            {bullet.opportunityId && (
                              <button
                                type="button"
                                onClick={() => onOpenOpportunity(bullet.opportunityId)}
                                className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#0F766E] hover:underline"
                              >
                                {t.actions.openReadiness}
                                <ArrowRight className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E6F9F6] text-[#0F766E]">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
                  <span className="animate-pulse-soft">
                    {lang === 'ta'
                      ? 'உங்கள் சுயவிவரத்தைப் பகுப்பாய்வு செய்கிறேன்...'
                      : 'Checking your local profile & readiness data...'}
                  </span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuery();
            }}
            className="flex items-center gap-2.5 border-t border-slate-200 bg-white p-3.5"
          >
            <input
              id="assistant-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.assistant.inputPlaceholder}
              className="flex-1 rounded-xl border border-slate-200 bg-[#F5F7FA] px-4 py-2.5 text-sm text-[#102447] focus:border-[#14B8A6] focus:bg-white focus:outline-none"
            />
            <button
              id="assistant-send-btn"
              type="submit"
              disabled={!input.trim() || isTyping}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#14B8A6] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#0D9488] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">{t.actions.send}</span>
            </button>
          </form>
        </section>

        {/* Suggested Prompts Sidebar */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="fb-card rounded-2xl p-5">
            <h3 className="mb-3 text-sm font-extrabold text-[#102447]">
              {t.assistant.suggestedTitle}
            </h3>
            <div className="space-y-2">
              {prompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendQuery(prompt)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-[#F5F7FA]/70 px-3.5 py-2.5 text-left text-xs font-semibold text-[#102447] transition hover:border-[#14B8A6] hover:bg-[#E6F9F6]/60 hover:text-[#0F766E]"
                >
                  <span>{prompt}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#102447] p-5 text-white">
            <h4 className="text-xs font-bold uppercase tracking-wide text-[#5EEAD4]">
              {lang === 'ta' ? 'தற்போதைய சுயவிவரம்' : 'Active Demo Context'}
            </h4>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-300">{t.profile.fullName}</dt>
                <dd className="truncate font-semibold">{profile.fullName}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-300">{t.profile.state}</dt>
                <dd className="font-semibold">{profile.state}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-300">{t.profile.degree}</dt>
                <dd className="font-semibold">{profile.degree}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-300">{t.profile.academicPercentage}</dt>
                <dd className="font-semibold">{profile.academicPercentage}%</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
