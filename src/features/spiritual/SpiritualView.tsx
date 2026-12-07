import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  Check,
  Heart,
  Plus,
  Search,
  Share2,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CONFESSION_COLLECTIONS, SAMPLE_BIBLE_CHAPTERS } from '../../data/bibleSampleData';
import {
  ActionButton,
  EmptyState,
  PrototypeNotice,
  SectionHeader,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { PrayerEntry } from '../../types/transformation';

export function BibleReaderView() {
  const { state, setState, notify } = useApp();
  const [selectedIdx, setSelectedIdx] = useState(5); // Romans 12 default
  const [searchQuery, setSearchQuery] = useState('');
  const [subTab, setSubTab] = useState<'read' | 'saved' | 'plans'>('read');

  const currentChapter = SAMPLE_BIBLE_CHAPTERS[selectedIdx] || SAMPLE_BIBLE_CHAPTERS[0];
  const chapterKey = `${currentChapter.book} ${currentChapter.chapter}`;
  const isBookmarked = state.bibleBookmarks.includes(chapterKey);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const hits: { ref: string; text: string; idx: number }[] = [];
    SAMPLE_BIBLE_CHAPTERS.forEach((ch, idx) => {
      ch.verses.forEach((v) => {
        if (v.text.toLowerCase().includes(q) || ch.book.toLowerCase().includes(q)) {
          hits.push({ ref: `${ch.book} ${ch.chapter}:${v.number}`, text: v.text, idx });
        }
      });
    });
    return hits;
  }, [searchQuery]);

  const selectChapter = (idx: number) => {
    setSelectedIdx(idx);
    const ch = SAMPLE_BIBLE_CHAPTERS[idx];
    const key = `${ch.book} ${ch.chapter}`;
    setState((prev) => ({
      ...prev,
      bibleHistory: [key, ...prev.bibleHistory.filter((k) => k !== key)].slice(0, 8),
    }));
  };

  const toggleBookmark = () => {
    setState((prev) => ({
      ...prev,
      bibleBookmarks: isBookmarked
        ? prev.bibleBookmarks.filter((b) => b !== chapterKey)
        : [chapterKey, ...prev.bibleBookmarks],
    }));
    notify(isBookmarked ? 'Bookmark removed' : `Bookmarked ${chapterKey}`);
  };

  const saveVerse = (verseNum: number, text: string) => {
    setState((prev) => ({
      ...prev,
      savedVerses: [
        {
          id: `sv-${Date.now()}`,
          book: currentChapter.book,
          chapter: currentChapter.chapter,
          verse: verseNum,
          text,
        },
        ...prev.savedVerses,
      ],
    }));
    notify(`Saved ${currentChapter.book} ${currentChapter.chapter}:${verseNum}`);
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Embedded Bible Application"
        subtitle="Navigate books and chapters, search passages, save verses, bookmark chapters, and follow reading plans."
      />

      <PrototypeNotice>
        Scripture Placeholder Notice: Sample public-domain passages are displayed for prototype navigation. Licensed Bible translations will be integrated once an authorised provider is configured.
      </PrototypeNotice>

      <div className="flex items-center gap-1.5 flex-wrap">
        {[
          { id: 'read', label: 'Scripture Reader' },
          { id: 'saved', label: `Saved Verses (${state.savedVerses.length})` },
          { id: 'plans', label: 'Reading Plans' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id as typeof subTab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer ${
              subTab === t.id
                ? 'bg-[#398B18] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                : 'bg-white border border-[#263229]/10 text-[#174B24] dark:bg-[#223027] dark:border-[#354439] dark:text-[#B5C1B5]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'read' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <SurfaceCard className="lg:col-span-4 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-[#263229]/45 dark:text-[#89988B] absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sample scriptures..."
                aria-label="Search sample scriptures"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
              />
            </div>

            {searchQuery.trim() ? (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {searchMatches.length === 0 ? (
                  <p className="text-xs text-[#263229]/60 dark:text-[#89988B]">No sample matches for “{searchQuery}”.</p>
                ) : (
                  searchMatches.map((m) => (
                    <button
                      key={m.ref}
                      type="button"
                      onClick={() => {
                        selectChapter(m.idx);
                        setSearchQuery('');
                      }}
                      className="w-full text-left p-2.5 rounded-xl bg-[#FFFBEA] dark:bg-[#2B3A30] border border-[#263229]/10 dark:border-[#354439] text-xs cursor-pointer"
                    >
                      <div className="font-semibold text-[#398B18] dark:text-[#A5D977]">{m.ref}</div>
                      <div className="text-[#263229]/80 dark:text-[#B5C1B5] line-clamp-2 mt-0.5">{m.text}</div>
                    </button>
                  ))
                )}
              </div>
            ) : (
              <div>
                <div className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2">Sample Books & Chapters</div>
                <div className="space-y-1.5">
                  {SAMPLE_BIBLE_CHAPTERS.map((ch, idx) => (
                    <button
                      key={`${ch.book}-${ch.chapter}`}
                      type="button"
                      onClick={() => selectChapter(idx)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between cursor-pointer ${
                        idx === selectedIdx
                          ? 'bg-[#EEF5E7] text-[#174B24] font-semibold dark:bg-[#2B3A30] dark:text-[#A5D977]'
                          : 'hover:bg-[#FFFBEA] text-[#263229]/75 dark:hover:bg-[#19251C] dark:text-[#B5C1B5]'
                      }`}
                    >
                      <span>{ch.book} {ch.chapter}</span>
                      {state.bibleBookmarks.includes(`${ch.book} ${ch.chapter}`) && (
                        <Bookmark className="w-3.5 h-3.5 text-[#398B18] dark:text-[#8BCB56]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-[#263229]/10 dark:border-[#354439]">
              <div className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-1.5">Recent Reading History</div>
              <div className="text-xs text-[#263229]/65 dark:text-[#89988B]">{state.bibleHistory.join(' · ')}</div>
            </div>
          </SurfaceCard>

          <SurfaceCard className="lg:col-span-8" padding="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#263229]/10 dark:border-[#354439]">
              <div>
                <div className="text-xs text-[#398B18] dark:text-[#A5D977] font-medium">Public Domain Sample</div>
                <h3 className="text-2xl font-semibold text-[#174B24] dark:text-[#F5F7F2]">{chapterKey}</h3>
              </div>
              <ActionButton
                size="sm"
                variant={isBookmarked ? 'primary' : 'secondary'}
                onClick={toggleBookmark}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {isBookmarked ? 'Bookmarked' : 'Bookmark Chapter'}
              </ActionButton>
            </div>

            <div className="space-y-4">
              {currentChapter.verses.map((v) => (
                <div key={v.number} className="group flex items-start justify-between gap-4">
                  <p className="text-base text-[#263229] dark:text-[#F5F7F2] leading-relaxed">
                    <span className="font-mono-num text-xs font-semibold text-[#398B18] dark:text-[#8BCB56] mr-2.5">
                      {v.number}
                    </span>
                    {v.text}
                  </p>
                  <button
                    type="button"
                    onClick={() => saveVerse(v.number, v.text)}
                    className="shrink-0 px-2.5 py-1 rounded-lg bg-[#EEF5E7] dark:bg-[#2B3A30] text-[#174B24] dark:text-[#A5D977] text-xs font-medium opacity-80 hover:opacity-100 cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>
      )}

      {subTab === 'saved' && (
        <SurfaceCard>
          <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Saved Verses</h3>
          {state.savedVerses.length === 0 ? (
            <EmptyState
              icon={<Bookmark className="w-5 h-5" />}
              title="No saved verses yet"
              description="Save any verse while reading to revisit it here."
            />
          ) : (
            <div className="space-y-3">
              {state.savedVerses.map((sv) => (
                <div key={sv.id} className="rounded-xl bg-[#FFFBEA] dark:bg-[#2B3A30] border border-[#263229]/10 dark:border-[#354439] p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-[#398B18] dark:text-[#A5D977]">
                      {sv.book} {sv.chapter}:{sv.verse}
                    </div>
                    <p className="text-sm text-[#174B24] dark:text-[#F5F7F2] mt-1 leading-relaxed">“{sv.text}”</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove saved verse ${sv.book} ${sv.chapter}:${sv.verse}`}
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        savedVerses: prev.savedVerses.filter((v) => v.id !== sv.id),
                      }))
                    }
                    className="p-1.5 text-[#263229]/45 hover:text-red-700 dark:text-[#89988B] dark:hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </SurfaceCard>
      )}

      {subTab === 'plans' && (
        <SurfaceCard>
          <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">7-Day Wisdom & Renewal Reading Plan</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { day: 1, passage: 'Genesis 1', theme: 'Order & Purpose' },
              { day: 2, passage: 'Psalms 23', theme: 'Peace & Guidance' },
              { day: 3, passage: 'Proverbs 3', theme: 'Wisdom & Trust' },
              { day: 4, passage: 'Matthew 5', theme: 'Character & Light' },
              { day: 5, passage: 'John 15', theme: 'Abiding & Fruitfulness' },
              { day: 6, passage: 'Romans 12', theme: 'Renewed Mind' },
              { day: 7, passage: 'Philippians 4', theme: 'Steadfast Peace' },
            ].map((item) => {
              const done = state.readingPlanDays.includes(item.day);
              return (
                <button
                  key={item.day}
                  type="button"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      readingPlanDays: done
                        ? prev.readingPlanDays.filter((d) => d !== item.day)
                        : [...prev.readingPlanDays, item.day],
                    }))
                  }
                  className={`p-4 rounded-xl border text-left cursor-pointer ${
                    done
                      ? 'bg-[#EEF5E7] border-[#398B18] dark:bg-[#2B3A30] dark:border-[#70B92C]'
                      : 'bg-white border-[#263229]/10 dark:bg-[#19251C] dark:border-[#354439]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-[#398B18] dark:text-[#A5D977]">
                    <span>Day {item.day}</span>
                    {done && <Check className="w-4 h-4" />}
                  </div>
                  <div className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2] mt-1">{item.passage}</div>
                  <div className="text-xs text-[#263229]/65 dark:text-[#B5C1B5]">{item.theme}</div>
                </button>
              );
            })}
          </div>
        </SurfaceCard>
      )}
    </div>
  );
}

export function SpiritualDailyView() {
  const { state, setState, notify } = useApp();
  const [newAffirmation, setNewAffirmation] = useState('');

  const addAffirmation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAffirmation.trim()) return;
    setState((prev) => ({
      ...prev,
      customAffirmations: [newAffirmation.trim(), ...prev.customAffirmations],
    }));
    setNewAffirmation('');
    notify('Custom affirmation added');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Daily Verse, Confessions & Affirmations"
        subtitle="Ground your day with daily scripture, thematic confessions, and personal encouragement."
      />

      <SurfaceCard tone="cream" padding="p-6">
        <div className="text-xs font-semibold text-[#398B18] dark:text-[#A5D977] mb-2">Daily Bible Verse</div>
        <blockquote className="text-lg font-semibold text-[#174B24] dark:text-[#F5F7F2] leading-relaxed">
          “{state.dailySpiritual.verseText}”
        </blockquote>
        <div className="text-xs font-semibold text-[#398B18] dark:text-[#8BCB56] mt-2">{state.dailySpiritual.verseReference}</div>
        <p className="text-sm text-[#263229]/80 dark:text-[#B5C1B5] mt-3 leading-relaxed">{state.dailySpiritual.verseReflection}</p>
        <div className="mt-4 flex gap-2">
          <ActionButton
            size="sm"
            variant="secondary"
            className="bg-white dark:bg-[#2B3A30]"
            onClick={async () => {
              const payload = `“${state.dailySpiritual.verseText}” — ${state.dailySpiritual.verseReference}`;
              try {
                await navigator.clipboard.writeText(payload);
              } catch {
                // Clipboard unavailable in restricted context
              }
              notify('Daily Bible verse copied to clipboard');
            }}
          >
            <Share2 className="w-3.5 h-3.5" />
            Share Verse
          </ActionButton>
        </div>
      </SurfaceCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SurfaceCard>
          <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Daily Confessions (Demonstration Content)</h3>
          <div className="space-y-4">
            {CONFESSION_COLLECTIONS.map((col) => (
              <div key={col.theme}>
                <div className="text-xs font-semibold text-[#398B18] dark:text-[#A5D977] mb-1.5">{col.theme}</div>
                <div className="space-y-2">
                  {col.items.map((text) => {
                    const saved = state.savedConfessions.includes(text);
                    return (
                      <div key={text} className="rounded-xl bg-[#FFFBEA] dark:bg-[#2B3A30] border border-[#263229]/10 dark:border-[#354439] p-3 flex items-start justify-between gap-3">
                        <p className="text-xs text-[#174B24] dark:text-[#F5F7F2] leading-relaxed">{text}</p>
                        <button
                          type="button"
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              savedConfessions: saved
                                ? prev.savedConfessions.filter((c) => c !== text)
                                : [...prev.savedConfessions, text],
                            }))
                          }
                          className={`text-xs font-medium shrink-0 cursor-pointer ${
                            saved ? 'text-[#398B18] dark:text-[#8BCB56]' : 'text-[#263229]/55 dark:text-[#89988B]'
                          }`}
                        >
                          {saved ? 'Saved' : 'Save'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Daily Affirmations</h3>
          <form onSubmit={addAffirmation} className="flex gap-2 mb-4">
            <input
              type="text"
              value={newAffirmation}
              onChange={(e) => setNewAffirmation(e.target.value)}
              placeholder="Write a personal affirmation..."
              aria-label="New personal affirmation"
              className="flex-1 px-3.5 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
            />
            <ActionButton type="submit" size="sm">
              <Plus className="w-3.5 h-3.5" />
              Add
            </ActionButton>
          </form>
          <div className="space-y-2">
            <div className="rounded-xl bg-[#EEF5E7]/70 dark:bg-[#2B3A30] p-3 text-xs text-[#174B24] dark:text-[#F5F7F2] leading-relaxed">
              {state.dailySpiritual.affirmationText}
            </div>
            {state.customAffirmations.map((aff, i) => (
              <div key={`${aff}-${i}`} className="rounded-xl bg-[#EEF5E7]/70 dark:bg-[#2B3A30] p-3 text-xs text-[#174B24] dark:text-[#F5F7F2] leading-relaxed flex items-start justify-between gap-2">
                <span>{aff}</span>
                <button
                  type="button"
                  aria-label="Delete custom affirmation"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      customAffirmations: prev.customAffirmations.filter((_, idx) => idx !== i),
                    }))
                  }
                  className="p-0.5 text-[#263229]/45 hover:text-red-700 dark:text-[#89988B] dark:hover:text-red-400 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </SurfaceCard>
      </div>
    </div>
  );
}

export function PrayerAndDevotionalView({ mode }: { mode: 'prayer' | 'devotionals' }) {
  const { state, setState, notify } = useApp();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PrayerEntry['category']>('Guidance');
  const [request, setRequest] = useState('');

  const addPrayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !request.trim()) return;
    setState((prev) => ({
      ...prev,
      prayers: [
        {
          id: `pr-${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          title: title.trim(),
          category,
          request: request.trim(),
          answered: false,
        },
        ...prev.prayers,
      ],
    }));
    setTitle('');
    setRequest('');
    notify('Prayer journal entry added');
  };

  const toggleAnswered = (id: string) => {
    setState((prev) => ({
      ...prev,
      prayers: prev.prayers.map((p) =>
        p.id === id
          ? {
              ...p,
              answered: !p.answered,
              testimony: !p.answered ? p.testimony || 'Marked as answered in prayer journal.' : p.testimony,
            }
          : p
      ),
    }));
  };

  if (mode === 'prayer') {
    return (
      <div className="space-y-5">
        <SectionHeader
          title="Prayer Journal"
          subtitle="Record personal prayer requests, categories, reflections, and testimonies."
        />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <SurfaceCard className="lg:col-span-5">
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">New Prayer Entry</h3>
            <form onSubmit={addPrayer} className="space-y-3">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PrayerEntry['category'])}
                aria-label="Prayer category"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
              >
                {['Gratitude', 'Guidance', 'Family', 'Purpose', 'Intercession'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Prayer focus title"
                aria-label="Prayer focus title"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
                required
              />
              <textarea
                rows={4}
                value={request}
                onChange={(e) => setRequest(e.target.value)}
                placeholder="Write your prayer request or gratitude note..."
                aria-label="Prayer request note"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
                required
              />
              <ActionButton type="submit" className="w-full">
                <Heart className="w-4 h-4" />
                Save Entry
              </ActionButton>
            </form>
          </SurfaceCard>

          <SurfaceCard className="lg:col-span-7">
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Prayer & Testimony Records</h3>
            {state.prayers.length === 0 ? (
              <EmptyState
                icon={<Heart className="w-5 h-5" />}
                title="No prayer journal entries yet"
                description="Write a personal prayer request, gratitude note, or reflection on the left."
              />
            ) : (
              <div className="space-y-3">
                {state.prayers.map((p) => (
                  <div key={p.id} className="rounded-xl border border-[#263229]/10 dark:border-[#354439] p-4 bg-[#FFFBEA]/40 dark:bg-[#2B3A30]/70">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#398B18] dark:text-[#A5D977] font-medium">
                        {p.category} · {p.date}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleAnswered(p.id)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                            p.answered
                              ? 'bg-[#398B18] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                              : 'bg-[#EEF5E7] text-[#174B24] dark:bg-[#19251C] dark:text-[#B5C1B5]'
                          }`}
                        >
                          {p.answered ? 'Answered Testimony' : 'Mark Answered'}
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete prayer entry ${p.title}`}
                          onClick={() => {
                            setState((prev) => ({
                              ...prev,
                              prayers: prev.prayers.filter((item) => item.id !== p.id),
                            }));
                            notify('Prayer entry deleted');
                          }}
                          className="p-1.5 text-[#263229]/45 hover:text-red-700 dark:text-[#89988B] dark:hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <h4 className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2] mt-1">{p.title}</h4>
                    <p className="text-xs text-[#263229]/80 dark:text-[#B5C1B5] mt-1 leading-relaxed">{p.request}</p>
                    {p.answered && p.testimony && (
                      <div className="mt-2 rounded-lg bg-[#EEF5E7] dark:bg-[#19251C] p-2.5 text-xs text-[#174B24] dark:text-[#A5D977]">
                        Testimony: {p.testimony}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </SurfaceCard>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Devotional Library"
        subtitle="Read daily and thematic devotionals prepared for spiritual nourishment and reflection."
      />
      {state.devotionals.length === 0 ? (
        <SurfaceCard>
          <EmptyState
            icon={<BookOpen className="w-5 h-5" />}
            title="No devotionals available"
            description="New devotional reflections will appear here once published."
          />
        </SurfaceCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {state.devotionals.map((dev) => (
            <SurfaceCard key={dev.id} className="flex flex-col justify-between">
              <div>
                <div className="text-xs text-[#398B18] dark:text-[#A5D977] font-medium">
                  {dev.theme} · {dev.scripture} · {dev.readTime}
                </div>
                <h3 className="text-lg font-semibold text-[#174B24] dark:text-[#F5F7F2] mt-1">{dev.title}</h3>
                <p className="text-xs text-[#263229]/60 dark:text-[#89988B] mt-0.5">{dev.author}</p>
                <p className="text-sm text-[#263229]/85 dark:text-[#B5C1B5] mt-3 leading-relaxed">{dev.body}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#263229]/10 dark:border-[#354439] flex items-center justify-between">
                <ActionButton
                  size="sm"
                  variant={dev.completed ? 'primary' : 'secondary'}
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      devotionals: prev.devotionals.map((d) =>
                        d.id === dev.id ? { ...d, completed: !d.completed } : d
                      ),
                    }))
                  }
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  {dev.completed ? 'Completed' : 'Mark as Read'}
                </ActionButton>
              </div>
            </SurfaceCard>
          ))}
        </div>
      )}
    </div>
  );
}
