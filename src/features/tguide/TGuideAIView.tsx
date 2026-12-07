import React, { useState } from 'react';
import { Lock, MessageSquare, Plus, Send, ShieldAlert, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ActionButton,
  PrototypeNotice,
  SectionHeader,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { TGuideConversation, TGuidePermissions } from '../../types/transformation';

const SUGGESTED_PROMPTS = [
  'Summarise my personal progress today',
  'Help me plan my afternoon study and tasks',
  'Review my monthly budget and savings',
  'Suggest a habit reflection & goal step',
  'Recommend a Bible verse and devotional',
  'Find a Daily Transformation episode or ebook',
];

export function TGuideAIView() {
  const { state, setState, notify } = useApp();
  const [activeConvId, setActiveConvId] = useState(state.tguideConversations[0]?.id || '');
  const [input, setInput] = useState('');
  const [showPermissions, setShowPermissions] = useState(false);

  const activeConv =
    state.tguideConversations.find((c) => c.id === activeConvId) ||
    state.tguideConversations[0];

  const generatePrototypeResponse = (query: string): string => {
    const q = query.toLowerCase();
    const p = state.tguidePermissions;
    const todayIso = new Date().toISOString().split('T')[0];

    const parts: string[] = [
      '[Prototype Demonstration Response — no live external AI API is connected]',
    ];

    if (q.includes('progress') || q.includes('summary') || q.includes('today')) {
      if (p.health) {
        const water = state.waterLogs
          .filter((w) => w.date === todayIso)
          .reduce((s, w) => s + w.amountMl, 0);
        parts.push(`Hydration: You have logged ${water} ml toward your ${state.user.preferences.waterTargetMl} ml target today.`);
      } else {
        parts.push('Health data access is currently turned off in T-Guide Permissions.');
      }
      if (p.tasks) {
        const open = state.tasks.filter((t) => !t.completed).length;
        parts.push(`Tasks: You have ${open} open tasks remaining.`);
      }
      if (p.habitsAndGoals) {
        const doneHabits = state.habits.filter((h) => h.completedDates.includes(todayIso)).length;
        parts.push(`Habits: ${doneHabits} of ${state.habits.length} daily habits checked off today.`);
      }
    } else if (q.includes('budget') || q.includes('finance') || q.includes('savings')) {
      if (!p.finance) {
        parts.push('Financial data access is disabled in your AI Privacy Permissions. Enable "Financial Wellbeing" to let T-Guide summarise your budget records.');
      } else {
        const income = state.transactions.filter((t) => t.type === 'Income').reduce((s, t) => s + t.amount, 0);
        const exp = state.transactions.filter((t) => t.type === 'Expense').reduce((s, t) => s + t.amount, 0);
        parts.push(
          `Budget Overview: Recorded income is ${state.user.preferences.currencySymbol}${income} and expenses are ${state.user.preferences.currencySymbol}${exp} (balance ${state.user.preferences.currencySymbol}${income - exp}). Remember: T-Guide assists with record organisation and does not make consequential financial decisions.`
        );
      }
    } else if (q.includes('study') || q.includes('task') || q.includes('plan') || q.includes('schedule')) {
      if (p.academic) {
        const nextAssign = state.assignments.find((a) => a.status !== 'Submitted');
        parts.push(
          nextAssign
            ? `Academic Priority: "${nextAssign.title}" (${nextAssign.courseCode}) is due ${nextAssign.dueDate}.`
            : 'All current assignments are marked Submitted.'
        );
      }
      if (p.calendar) {
        const todayEv = state.events.filter((e) => e.date === todayIso);
        parts.push(
          todayEv.length > 0
            ? `Today’s Calendar: ${todayEv.map((e) => `${e.startTime} ${e.title}`).join('; ')}.`
            : 'Your calendar has no remaining events today.'
        );
      }
      if (p.notes) {
        parts.push(`Notes available for review: ${state.notes.length} notes across your notebooks.`);
      }
    } else if (q.includes('bible') || q.includes('devotional') || q.includes('spiritual')) {
      if (p.spiritual) {
        parts.push(
          `Today’s Verse: "${state.dailySpiritual.verseText}" (${state.dailySpiritual.verseReference}). You also have ${state.devotionals.length} devotionals in the Devotional Library.`
        );
      } else {
        parts.push('Spiritual data access is currently turned off in permissions.');
      }
    } else if (q.includes('episode') || q.includes('podcast') || q.includes('ebook') || q.includes('resource')) {
      const ep = state.episodes[0];
      const book = state.ebooks[0];
      parts.push(
        `Recommended from Library: Watch Ep. ${ep.episodeNumber} "${ep.title}" on Daily Transformation with Neco, or continue reading "${book.title}" (${book.progressPercent}% complete).`
      );
    } else {
      parts.push(
        `I can help organise tasks, study schedules, note summaries, habit reflections, goal milestones, budget reviews, Bible study, and podcast/ebook discovery based on your permitted categories.`
      );
    }

    return parts.join('\n\n');
  };

  const sendMessage = (textToSend?: string) => {
    const content = (textToSend ?? input).trim();
    if (!content) return;

    const nowTime = new Date().toTimeString().slice(0, 5);
    const userMsg = { id: `m-${Date.now()}`, role: 'user' as const, content, timestamp: nowTime };
    const replyMsg = {
      id: `m-${Date.now() + 1}`,
      role: 'assistant' as const,
      content: generatePrototypeResponse(content),
      timestamp: nowTime,
    };

    if (!activeConv) {
      const newConv: TGuideConversation = {
        id: `tg-${Date.now()}`,
        title: content.slice(0, 34),
        updatedAt: 'Just now',
        messages: [userMsg, replyMsg],
      };
      setState((prev) => ({
        ...prev,
        tguideConversations: [newConv, ...prev.tguideConversations],
      }));
      setActiveConvId(newConv.id);
    } else {
      setState((prev) => ({
        ...prev,
        tguideConversations: prev.tguideConversations.map((c) =>
          c.id === activeConv.id
            ? {
                ...c,
                updatedAt: 'Just now',
                messages: [...c.messages, userMsg, replyMsg],
              }
            : c
        ),
      }));
    }
    if (!textToSend) setInput('');
  };

  const startNewConversation = () => {
    const newConv: TGuideConversation = {
      id: `tg-${Date.now()}`,
      title: 'New Conversation',
      updatedAt: 'Just now',
      messages: [
        {
          id: `m-${Date.now()}`,
          role: 'assistant',
          timestamp: new Date().toTimeString().slice(0, 5),
          content:
            'Started a new T-Guide AI demonstration conversation. Ask about your schedule, study plan, habits, goals, budget records, or library resources.',
        },
      ],
    };
    setState((prev) => ({
      ...prev,
      tguideConversations: [newConv, ...prev.tguideConversations],
    }));
    setActiveConvId(newConv.id);
  };

  const togglePermission = (key: keyof TGuidePermissions) => {
    setState((prev) => ({
      ...prev,
      tguidePermissions: {
        ...prev.tguidePermissions,
        [key]: !prev.tguidePermissions[key],
      },
    }));
    notify('T-Guide AI data access permission updated');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="T-Guide AI"
        subtitle="Your integrated personal companion across scheduling, study planning, habits, goals, finances, and learning resources."
        action={
          <div className="flex items-center gap-2">
            <ActionButton
              size="sm"
              variant="secondary"
              onClick={() => setShowPermissions((v) => !v)}
            >
              <Lock className="w-3.5 h-3.5" />
              Data Permissions
            </ActionButton>
            <ActionButton size="sm" onClick={startNewConversation}>
              <Plus className="w-3.5 h-3.5" />
              New Chat
            </ActionButton>
          </div>
        }
      />

      <PrototypeNotice>
        T-Guide AI Demonstration Mode: No live external AI backend is connected yet. Responses below are generated locally using only the workspace data categories you permit. T-Guide never makes independent consequential medical or financial decisions.
      </PrototypeNotice>

      {showPermissions && (
        <SurfaceCard tone="sage">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">
            <ShieldAlert className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56]" />
            Control Which Personal Data Categories T-Guide AI Can Reference
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {(
              [
                ['tasks', 'Tasks & To-Dos'],
                ['calendar', 'Calendar Events'],
                ['health', 'Health & Water'],
                ['academic', 'Student Planner'],
                ['finance', 'Budget Records'],
                ['spiritual', 'Spiritual Hub'],
                ['notes', 'Personal Notes'],
                ['habitsAndGoals', 'Habits & Goals'],
              ] as [keyof TGuidePermissions, string][]
            ).map(([key, label]) => {
              const on = state.tguidePermissions[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => togglePermission(key)}
                  className={`px-3 py-2 rounded-xl border text-xs font-medium text-left flex items-center justify-between cursor-pointer ${
                    on
                      ? 'bg-white border-[#398B18] text-[#174B24] dark:bg-[#19251C] dark:border-[#70B92C] dark:text-[#A5D977]'
                      : 'bg-[#FFFBEA] border-[#263229]/10 text-[#263229]/55 dark:bg-[#223027] dark:border-[#354439] dark:text-[#89988B]'
                  }`}
                >
                  <span>{label}</span>
                  <span>{on ? 'On' : 'Off'}</span>
                </button>
              );
            })}
          </div>
        </SurfaceCard>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Conversation History */}
        <SurfaceCard className="lg:col-span-4 flex flex-col justify-between" padding="p-4">
          <div>
            <h3 className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2.5">Conversation History</h3>
            <div className="space-y-1.5">
              {state.tguideConversations.map((conv) => (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => setActiveConvId(conv.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition-colors cursor-pointer ${
                    activeConv?.id === conv.id
                      ? 'bg-[#EEF5E7] text-[#174B24] font-semibold dark:bg-[#2B3A30] dark:text-[#A5D977]'
                      : 'hover:bg-[#FFFBEA] text-[#263229]/80 dark:hover:bg-[#19251C] dark:text-[#B5C1B5]'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <MessageSquare className="w-3.5 h-3.5 text-[#398B18] dark:text-[#8BCB56] shrink-0" />
                    <span className="truncate">{conv.title}</span>
                  </div>
                  <div className="text-[11px] text-[#263229]/55 dark:text-[#89988B] mt-0.5 pl-5">{conv.updatedAt}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-[#263229]/10 dark:border-[#354439]">
            <div className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2">Suggested Prompts</div>
            <div className="space-y-1.5">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="w-full text-left px-3 py-2 rounded-xl bg-[#FFFBEA] dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] text-xs text-[#174B24] dark:text-[#B5C1B5] hover:bg-[#EEF5E7] dark:hover:bg-[#2B3A30] dark:hover:text-[#F5F7F2] transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </SurfaceCard>

        {/* Chat Workspace */}
        <SurfaceCard className="lg:col-span-8 flex flex-col justify-between min-h-[480px] overflow-hidden" padding="p-0">
          <div className="px-5 py-3.5 border-b border-[#263229]/10 dark:border-[#354439] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14] flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">T-Guide Assistant</div>
                <div className="text-[11px] text-[#263229]/60 dark:text-[#89988B]">Prototype Demonstration Chat</div>
              </div>
            </div>
          </div>

          <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[420px]">
            {activeConv?.messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-[#174B24] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                      : 'bg-[#EEF5E7]/85 text-[#263229] border border-[#263229]/10 dark:bg-[#2B3A30] dark:text-[#F5F7F2] dark:border-[#354439]'
                  }`}
                >
                  {m.content}
                  <div
                    className={`text-[10px] font-mono-num mt-1.5 ${
                      m.role === 'user' ? 'text-white/70 dark:text-[#111A14]/75' : 'text-[#263229]/50 dark:text-[#89988B]'
                    }`}
                  >
                    {m.timestamp}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-4 border-t border-[#263229]/10 dark:border-[#354439] flex gap-2 bg-[#FFFBEA]/50 dark:bg-[#19251C]"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask T-Guide about your schedule, study plan, habits, budget, or library..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#223027] text-[#263229] dark:text-[#F5F7F2] text-sm focus:outline-none focus:border-[#398B18] dark:focus:border-[#70B92C]"
            />
            <ActionButton type="submit">
              <Send className="w-4 h-4" />
              Send
            </ActionButton>
          </form>
        </SurfaceCard>
      </div>
    </div>
  );
}
