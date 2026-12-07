import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  Bookmark,
  Check,
  Clock,
  Headphones,
  Play,
  Search,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ActionButton,
  EmptyState,
  Modal,
  ProgressBar,
  PrototypeNotice,
  SectionHeader,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { BibleReaderView, PrayerAndDevotionalView } from '../spiritual/SpiritualView';
import { NecoNetworkView } from './NecoNetworkView';
import { EbookItem, PodcastEpisode } from '../../types/transformation';

export function LibraryHub() {
  const { state, setState, librarySection, setLibrarySection, notify } = useApp();
  const [epSearch, setEpSearch] = useState('');
  const [epFilter, setEpFilter] = useState<'all' | 'saved' | 'history'>('all');
  const [activeEpisodeId, setActiveEpisodeId] = useState<string>(state.episodes[0]?.id || '');

  const [bookSearch, setBookSearch] = useState('');
  const [bookCategory, setBookCategory] = useState('All');
  const [readingBookId, setReadingBookId] = useState<string | null>(null);

  const activeEpisode =
    state.episodes.find((e) => e.id === activeEpisodeId) || state.episodes[0] || null;
  const readingBook: EbookItem | null =
    readingBookId ? state.ebooks.find((b) => b.id === readingBookId) || null : null;

  const filteredEpisodes = state.episodes
    .filter((e) => (epFilter === 'saved' ? e.saved : epFilter === 'history' ? e.watched : true))
    .filter(
      (e) =>
        !epSearch.trim() ||
        e.title.toLowerCase().includes(epSearch.toLowerCase()) ||
        e.description.toLowerCase().includes(epSearch.toLowerCase())
    );

  const toggleSaveEpisode = (id: string) => {
    setState((prev) => ({
      ...prev,
      episodes: prev.episodes.map((ep) => (ep.id === id ? { ...ep, saved: !ep.saved } : ep)),
    }));
  };

  const watchEpisode = (ep: PodcastEpisode) => {
    setActiveEpisodeId(ep.id);
    setState((prev) => ({
      ...prev,
      episodes: prev.episodes.map((item) =>
        item.id === ep.id ? { ...item, watched: true } : item
      ),
    }));
    notify(`Loaded Ep. ${ep.episodeNumber} in player`);
  };

  const filteredBooks = state.ebooks
    .filter((b) => bookCategory === 'All' || b.category === bookCategory)
    .filter(
      (b) =>
        !bookSearch.trim() ||
        b.title.toLowerCase().includes(bookSearch.toLowerCase()) ||
        b.author.toLowerCase().includes(bookSearch.toLowerCase())
    );

  const updateBookProgress = (id: string, progressPercent: number) => {
    setState((prev) => ({
      ...prev,
      ebooks: prev.ebooks.map((b) => (b.id === id ? { ...b, progressPercent } : b)),
    }));
  };

  return (
    <div className="space-y-6 min-w-0">
      <div className="border-b border-[#263229]/10 dark:border-[#354439] pb-3 min-w-0">
        <div className="flex items-center gap-1.5 t-tab-strip pb-1">
          {[
            { id: 'neco_network' as const, label: 'NECO Network' },
            { id: 'podcast' as const, label: 'Daily Transformation with Neco' },
            { id: 'ebooks' as const, label: 'Ebook Library' },
            { id: 'bible' as const, label: 'Bible Reader' },
            { id: 'devotionals' as const, label: 'Devotionals' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setLibrarySection(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                librarySection === tab.id
                  ? 'bg-[#174B24] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                  : 'bg-white border border-[#263229]/10 text-[#263229]/75 hover:bg-[#EEF5E7] dark:bg-[#223027] dark:border-[#354439] dark:text-[#B5C1B5] dark:hover:bg-[#2B3A30] dark:hover:text-[#F5F7F2]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {librarySection === 'neco_network' && <NecoNetworkView />}

      {librarySection === 'podcast' && (
        <div className="space-y-6">
          <SectionHeader
            title="Daily Transformation with Neco"
            subtitle="Watch featured episodes, browse the programme archive, save favourites, and manage new-episode notifications."
            action={
              <ActionButton
                size="sm"
                variant={state.podcastAlertsEnabled ? 'primary' : 'secondary'}
                onClick={() => {
                  setState((prev) => ({
                    ...prev,
                    podcastAlertsEnabled: !prev.podcastAlertsEnabled,
                  }));
                  notify(
                    state.podcastAlertsEnabled
                      ? 'New-episode alerts paused'
                      : 'New-episode alerts enabled'
                  );
                }}
              >
                <Bell className="w-3.5 h-3.5" />
                {state.podcastAlertsEnabled ? 'Alerts On' : 'Enable Alerts'}
              </ActionButton>
            }
          />

          <PrototypeNotice>
            YouTube Integration Structure Ready: Sample episodes are shown below. Official YouTube channel, playlist, and authorised video embed URLs will connect directly into this player when provided.
          </PrototypeNotice>

          {/* Featured Player */}
          {activeEpisode && (
            <SurfaceCard padding="p-0" className="overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-7 bg-[#174B24] dark:bg-[#19251C] text-white p-6 sm:p-8 flex flex-col justify-between min-h-[240px] border-b lg:border-b-0 lg:border-r border-[#354439]/40">
                  <div className="flex items-center justify-between text-xs text-[#EEF5E7]/80">
                    <span>YouTube Embed Placeholder · Episode {activeEpisode.episodeNumber}</span>
                    <span className="font-mono-num flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {activeEpisode.duration}
                    </span>
                  </div>
                  <div className="my-6 flex flex-col items-center justify-center text-center">
                    <div className="w-14 h-14 rounded-full bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14] flex items-center justify-center mb-3 border border-white/25 dark:border-[#A5D977]/40">
                      <Play className="w-6 h-6 ml-0.5" />
                    </div>
                    <h3 className="text-xl font-semibold text-white dark:text-[#F5F7F2] max-w-lg text-balance">
                      {activeEpisode.title}
                    </h3>
                    <p className="text-xs text-[#EEF5E7]/75 dark:text-[#B5C1B5] mt-1">
                      Daily Transformation with Neco · Published {activeEpisode.publishedAt}
                    </p>
                  </div>
                  <div className="text-[11px] text-[#EEF5E7]/70 dark:text-[#89988B] text-center">
                    Awaiting official YouTube video ID for live embedded playback
                  </div>
                </div>

                <div className="lg:col-span-5 p-6 flex flex-col justify-between bg-white dark:bg-[#223027]">
                  <div>
                    <div className="text-xs font-semibold text-[#398B18] dark:text-[#A5D977]">
                      {activeEpisode.category} · Ep. {activeEpisode.episodeNumber}
                    </div>
                    <h3 className="text-lg font-semibold text-[#174B24] dark:text-[#F5F7F2] mt-1">
                      {activeEpisode.title}
                    </h3>
                    <p className="text-sm text-[#263229]/80 dark:text-[#B5C1B5] mt-2 leading-relaxed">
                      {activeEpisode.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#263229]/10 dark:border-[#354439] flex items-center gap-2">
                    <ActionButton
                      size="sm"
                      variant={activeEpisode.saved ? 'primary' : 'secondary'}
                      onClick={() => toggleSaveEpisode(activeEpisode.id)}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      {activeEpisode.saved ? 'Saved' : 'Save Episode'}
                    </ActionButton>
                    <span className="text-xs text-[#263229]/60 dark:text-[#89988B] ml-auto">
                      {activeEpisode.watched ? 'In viewing history' : 'Unwatched'}
                    </span>
                  </div>
                </div>
              </div>
            </SurfaceCard>
          )}

          {/* Archive Filter & Grid */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#EEF5E7] dark:bg-[#2B3A30] rounded-xl">
              {[
                { id: 'all', label: 'All Episodes' },
                { id: 'saved', label: 'Saved' },
                { id: 'history', label: 'Viewing History' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEpFilter(t.id as typeof epFilter)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                    epFilter === t.id
                      ? 'bg-white text-[#174B24] dark:bg-[#19251C] dark:text-[#F5F7F2]'
                      : 'text-[#263229]/70 dark:text-[#B5C1B5]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#263229]/45 dark:text-[#89988B] absolute left-3 top-2.5" />
              <input
                type="text"
                value={epSearch}
                onChange={(e) => setEpSearch(e.target.value)}
                placeholder="Search episodes..."
                aria-label="Search episodes"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
              />
            </div>
          </div>

          {filteredEpisodes.length === 0 ? (
            <SurfaceCard>
              <EmptyState
                icon={<Headphones className="w-5 h-5" />}
                title="No matching episodes"
                description="Try clearing your search query or switching back to All Episodes."
                action={
                  <ActionButton
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setEpSearch('');
                      setEpFilter('all');
                    }}
                  >
                    Reset Filters
                  </ActionButton>
                }
              />
            </SurfaceCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredEpisodes.map((ep) => (
                <SurfaceCard key={ep.id} className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#263229]/60 dark:text-[#89988B] mb-1.5">
                      <span className="font-semibold text-[#398B18] dark:text-[#A5D977]">
                        Ep. {ep.episodeNumber} · {ep.category}
                      </span>
                      <span className="font-mono-num">{ep.publishedAt} · {ep.duration}</span>
                    </div>
                    <h4 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">{ep.title}</h4>
                    <p className="text-xs text-[#263229]/75 dark:text-[#B5C1B5] mt-1.5 leading-relaxed">{ep.description}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#263229]/10 dark:border-[#354439] flex items-center justify-between">
                    <ActionButton size="sm" onClick={() => watchEpisode(ep)}>
                      <Headphones className="w-3.5 h-3.5" />
                      Play Episode
                    </ActionButton>
                    <button
                      type="button"
                      onClick={() => toggleSaveEpisode(ep.id)}
                      className={`text-xs font-medium flex items-center gap-1 cursor-pointer ${
                        ep.saved ? 'text-[#398B18] dark:text-[#8BCB56]' : 'text-[#263229]/60 dark:text-[#89988B]'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      {ep.saved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </SurfaceCard>
              ))}
            </div>
          )}
        </div>
      )}

      {librarySection === 'ebooks' && (
        <div className="space-y-5">
          <SectionHeader
            title="Transformation Ebook Library"
            subtitle="Browse personal development, educational, and spiritual sample books with bookmarks and reading progress."
          />

          <PrototypeNotice>
            Authorised Content Policy: All books below are clearly marked sample entries created for the prototype. Only legally distributable or licensed ebooks will be published in production.
          </PrototypeNotice>

          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            <div className="flex items-center gap-1.5 t-tab-strip pb-1">
              {['All', 'Personal Development', 'Educational', 'Spiritual', 'Guides'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setBookCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer ${
                    bookCategory === cat
                      ? 'bg-[#398B18] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                      : 'bg-white border border-[#263229]/10 text-[#174B24] dark:bg-[#223027] dark:border-[#354439] dark:text-[#B5C1B5]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#263229]/45 dark:text-[#89988B] absolute left-3 top-2.5" />
              <input
                type="text"
                value={bookSearch}
                onChange={(e) => setBookSearch(e.target.value)}
                placeholder="Search titles or authors..."
                aria-label="Search ebooks by title or author"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
              />
            </div>
          </div>

          {filteredBooks.length === 0 ? (
            <SurfaceCard>
              <EmptyState
                icon={<BookOpen className="w-5 h-5" />}
                title="No matching ebooks"
                description="Reset the category or search filter to browse available sample titles."
                action={
                  <ActionButton
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setBookSearch('');
                      setBookCategory('All');
                    }}
                  >
                    Show All Ebooks
                  </ActionButton>
                }
              />
            </SurfaceCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredBooks.map((book) => (
                <SurfaceCard key={book.id} className="flex flex-col justify-between" padding="p-4">
                  <div>
                    {/* Editorial Typographic Cover */}
                    <div className="rounded-xl bg-[#174B24] dark:bg-[#19251C] dark:border dark:border-[#354439] text-white p-4 h-40 flex flex-col justify-between mb-3">
                      <span className="text-[10px] uppercase tracking-wider text-[#EEF5E7]/75 dark:text-[#A5D977]">
                        {book.category}
                      </span>
                      <div className="font-display font-semibold text-base leading-snug text-balance">
                        {book.title}
                      </div>
                      <div className="text-[11px] text-[#EEF5E7]/80 dark:text-[#B5C1B5]">{book.author}</div>
                    </div>

                    <p className="text-xs text-[#263229]/75 dark:text-[#B5C1B5] line-clamp-2 leading-relaxed mb-3">
                      {book.summary}
                    </p>

                    <div className="flex items-center justify-between text-[11px] font-mono-num text-[#263229]/70 dark:text-[#89988B] mb-1">
                      <span>{book.pages} pages</span>
                      <span>{book.progressPercent}% read</span>
                    </div>
                    <ProgressBar value={book.progressPercent} height="h-1.5" />
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#263229]/10 dark:border-[#354439] flex items-center justify-between gap-2">
                    <ActionButton size="sm" onClick={() => setReadingBookId(book.id)} className="flex-1">
                      <BookOpen className="w-3.5 h-3.5" />
                      Read Sample
                    </ActionButton>
                    <button
                      type="button"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          ebooks: prev.ebooks.map((b) =>
                            b.id === book.id ? { ...b, bookmarked: !b.bookmarked } : b
                          ),
                        }))
                      }
                      className={`p-2 rounded-xl border cursor-pointer ${
                        book.bookmarked
                          ? 'bg-[#EEF5E7] border-[#398B18] text-[#398B18] dark:bg-[#2B3A30] dark:border-[#70B92C] dark:text-[#A5D977]'
                          : 'border-[#263229]/10 text-[#263229]/55 dark:border-[#354439] dark:text-[#89988B]'
                      }`}
                      aria-label="Bookmark book"
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                  </div>
                </SurfaceCard>
              ))}
            </div>
          )}
        </div>
      )}

      {librarySection === 'bible' && <BibleReaderView />}
      {librarySection === 'devotionals' && <PrayerAndDevotionalView mode="devotionals" />}

      <Modal
        open={Boolean(readingBook)}
        onClose={() => setReadingBookId(null)}
        title={readingBook?.title || 'Sample Reader'}
        maxWidth="max-w-2xl"
      >
        {readingBook && (
          <div className="space-y-4">
            <div className="text-xs text-[#398B18] dark:text-[#A5D977] font-medium">
              {readingBook.author} · {readingBook.category} · {readingBook.pages} pages
            </div>
            <div className="rounded-xl bg-white dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] p-5 text-sm text-[#263229] dark:text-[#F5F7F2] leading-relaxed">
              {readingBook.sampleExcerpt}
            </div>
            <div>
              <div className="flex justify-between text-xs font-mono-num text-[#263229] dark:text-[#B5C1B5] mb-1">
                <span>Update Reading Progress</span>
                <span>{readingBook.progressPercent}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={readingBook.progressPercent}
                aria-label="Reading progress percentage"
                onChange={(e) => updateBookProgress(readingBook.id, Number(e.target.value))}
                className="w-full accent-[#398B18] dark:accent-[#70B92C]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <ActionButton
                variant={readingBook.inReadingList ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => {
                  setState((prev) => ({
                    ...prev,
                    ebooks: prev.ebooks.map((b) =>
                      b.id === readingBook.id ? { ...b, inReadingList: !b.inReadingList } : b
                    ),
                  }));
                  notify('Reading list updated');
                }}
              >
                <Check className="w-3.5 h-3.5" />
                {readingBook.inReadingList ? 'In Reading List' : 'Add to Reading List'}
              </ActionButton>
              <ActionButton size="sm" onClick={() => setReadingBookId(null)}>
                Close Reader
              </ActionButton>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
