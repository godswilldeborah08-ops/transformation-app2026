import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Edit3,
  ExternalLink,
  FileText,
  Film,
  FolderOpen,
  Headphones,
  ListVideo,
  Newspaper,
  Play,
  Radio,
  Search,
  Sparkles,
  Youtube,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ActionButton,
  BrandLogo,
  EmptyState,
  Modal,
  PrototypeNotice,
  SectionHeader,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { LibraryResourceItem, MediaResourceType } from '../../types/transformation';

const NECO_CHANNEL_URL = 'https://youtube.com/@neconetwork';

const RESOURCE_FORMAT_META: {
  id: 'all' | MediaResourceType;
  label: string;
  icon: typeof Film;
}[] = [
  { id: 'all', label: 'All Supplied', icon: FolderOpen },
  { id: 'video_teaching', label: 'Video Teachings', icon: Film },
  { id: 'ebook', label: 'E-books', icon: BookOpen },
  { id: 'pdf_document', label: 'PDF Documents', icon: FileText },
  { id: 'audio_message', label: 'Audio Messages', icon: Headphones },
  { id: 'article', label: 'Articles', icon: Newspaper },
  { id: 'study_material', label: 'Study Materials', icon: Sparkles },
  { id: 'curated_playlist', label: 'Curated Playlists', icon: ListVideo },
];

function ResourceThumbnail({
  item,
  aspectClass = 'aspect-video',
}: {
  item: LibraryResourceItem;
  aspectClass?: string;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`relative w-full ${aspectClass} rounded-xl overflow-hidden bg-[#174B24] dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] flex items-center justify-center`}
    >
      {item.thumbnailUrl && !imgError ? (
        <img
          src={item.thumbnailUrl}
          alt={item.title}
          onError={() => setImgError(true)}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="flex flex-col items-center justify-center text-center p-4 text-white/90">
          <div className="w-11 h-11 rounded-full bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14] flex items-center justify-center mb-2">
            <Play className="w-5 h-5 ml-0.5" />
          </div>
          <span className="text-xs font-medium text-[#EEF5E7]">{item.title}</span>
          <span className="text-[11px] text-[#EEF5E7]/70 mt-0.5">YouTube Video</span>
        </div>
      )}

      {/* Subtle top indicators */}
      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#111A14]/80 text-white text-[11px] font-medium backdrop-blur-xs">
          <Youtube className="w-3.5 h-3.5 text-red-400" />
          YouTube
        </span>
        {item.isLiveStream && (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-red-600/90 text-white text-[11px] font-medium">
            <Radio className="w-3 h-3" />
            Live Stream Link
          </span>
        )}
      </div>
    </div>
  );
}

function MediaResourceCard({
  item,
  onSelect,
  onToggleSave,
}: {
  item: LibraryResourceItem;
  onSelect: (item: LibraryResourceItem) => void;
  onToggleSave: (id: string) => void;
}) {
  return (
    <SurfaceCard className="flex flex-col justify-between h-full" padding="p-4">
      <div>
        <button
          type="button"
          onClick={() => onSelect(item)}
          className="w-full text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398B18] rounded-xl"
          aria-label={`Open ${item.title}`}
        >
          <ResourceThumbnail item={item} />
        </button>

        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#398B18] dark:text-[#A5D977] truncate">
            {item.category && item.category !== 'Unassigned' ? item.category : 'Uncategorised'}
          </span>
          {item.featured && (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#EEF5E7] text-[#174B24] dark:bg-[#2B3A30] dark:text-[#A5D977]">
              Featured
            </span>
          )}
        </div>

        <h4 className="mt-1 text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] leading-snug">
          {item.title}
        </h4>

        <p className="mt-1.5 text-xs text-[#263229]/70 dark:text-[#B5C1B5] line-clamp-2 leading-relaxed">
          {item.description?.trim()
            ? item.description
            : 'Available to watch via YouTube embed or directly on the official NECO Network YouTube channel.'}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-[#263229]/10 dark:border-[#354439] flex items-center justify-between gap-2">
        <ActionButton size="sm" onClick={() => onSelect(item)} className="flex-1">
          <Play className="w-3.5 h-3.5" />
          Watch Video
        </ActionButton>

        <a
          href={item.externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${item.title} on YouTube`}
          title="Watch directly on YouTube"
          className="p-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] text-[#263229]/75 dark:text-[#B5C1B5] hover:bg-[#EEF5E7] dark:hover:bg-[#2B3A30] hover:text-[#174B24] dark:hover:text-[#F5F7F2] transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
        </a>

        <button
          type="button"
          onClick={() => onToggleSave(item.id)}
          aria-label={item.saved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
          className={`p-2 rounded-xl border cursor-pointer transition-colors ${
            item.saved
              ? 'bg-[#EEF5E7] border-[#398B18] text-[#398B18] dark:bg-[#2B3A30] dark:border-[#70B92C] dark:text-[#A5D977]'
              : 'border-[#263229]/15 text-[#263229]/60 hover:bg-[#EEF5E7] dark:border-[#354439] dark:text-[#89988B] dark:hover:bg-[#2B3A30]'
          }`}
        >
          <Bookmark className="w-4 h-4" />
        </button>
      </div>
    </SurfaceCard>
  );
}

export function NecoNetworkView() {
  const { state, setState, setLibrarySection, notify } = useApp();
  const resources = state.necoLibraryResources;

  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFormat, setSelectedFormat] = useState<'all' | MediaResourceType>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [savedOnly, setSavedOnly] = useState(false);

  // Local optional metadata editor modal
  const [editingResource, setEditingResource] = useState<LibraryResourceItem | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftCategory, setDraftCategory] = useState('');
  const [draftDescription, setDraftDescription] = useState('');
  const [draftNotes, setDraftNotes] = useState('');

  const browseRef = useRef<HTMLDivElement | null>(null);

  const selectedResource = useMemo(
    () => resources.find((r) => r.id === selectedVideoId) || null,
    [resources, selectedVideoId]
  );

  const availableCategories = useMemo(() => {
    const cats = new Set<string>();
    resources.forEach((r) => {
      if (r.category && r.category.trim()) cats.add(r.category.trim());
    });
    return ['All', ...Array.from(cats)];
  }, [resources]);

  const featuredResource = useMemo(
    () => resources.find((r) => r.featured) || resources[0] || null,
    [resources]
  );

  const recentlyAddedResources = useMemo(
    () => [...resources].sort((a, b) => a.addedOrder - b.addedOrder),
    [resources]
  );

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return recentlyAddedResources
      .filter((r) => selectedFormat === 'all' || r.resourceType === selectedFormat)
      .filter((r) => (savedOnly ? r.saved : true))
      .filter((r) => selectedCategory === 'All' || r.category === selectedCategory)
      .filter(
        (r) =>
          !q ||
          r.title.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          (r.description || '').toLowerCase().includes(q) ||
          (r.userNotes || '').toLowerCase().includes(q) ||
          r.externalUrl.toLowerCase().includes(q)
      );
  }, [recentlyAddedResources, selectedFormat, savedOnly, selectedCategory, searchQuery]);

  const openVideoDetail = (item: LibraryResourceItem) => {
    setSelectedVideoId(item.id);
    setState((prev) => ({
      ...prev,
      necoLibraryResources: prev.necoLibraryResources.map((r) =>
        r.id === item.id ? { ...r, watched: true } : r
      ),
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSaveResource = (id: string) => {
    setState((prev) => ({
      ...prev,
      necoLibraryResources: prev.necoLibraryResources.map((r) =>
        r.id === id ? { ...r, saved: !r.saved } : r
      ),
    }));
  };

  const openEditModal = (item: LibraryResourceItem) => {
    setEditingResource(item);
    setDraftTitle(item.title);
    setDraftCategory(item.category);
    setDraftDescription(item.description || '');
    setDraftNotes(item.userNotes || '');
  };

  const saveLocalMetadata = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingResource) return;
    const cleanTitle = draftTitle.trim() || editingResource.defaultTitle;
    const cleanCategory = draftCategory.trim() || 'Unassigned';
    setState((prev) => ({
      ...prev,
      necoLibraryResources: prev.necoLibraryResources.map((r) =>
        r.id === editingResource.id
          ? {
              ...r,
              title: cleanTitle,
              category: cleanCategory,
              description: draftDescription.trim() || undefined,
              userNotes: draftNotes.trim() || undefined,
            }
          : r
      ),
    }));
    setEditingResource(null);
    notify('Saved local video details');
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedFormat('all');
    setSelectedCategory('All');
    setSavedOnly(false);
  };

  // VIDEO DETAIL VIEW
  if (selectedResource) {
    const embedSrc = selectedResource.youtubeId
      ? `https://www.youtube.com/embed/${selectedResource.youtubeId}?rel=0`
      : '';

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() => setSelectedVideoId(null)}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Library
          </ActionButton>

          <div className="flex flex-wrap items-center gap-2">
            <ActionButton
              variant="secondary"
              size="sm"
              onClick={() => openEditModal(selectedResource)}
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit Local Notes
            </ActionButton>
            <ActionButton
              variant={selectedResource.saved ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => toggleSaveResource(selectedResource.id)}
            >
              <Bookmark className="w-3.5 h-3.5" />
              {selectedResource.saved ? 'Saved' : 'Save Video'}
            </ActionButton>
            <a
              href={selectedResource.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 font-medium rounded-xl px-4 py-2 text-xs min-h-[36px] bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14] hover:bg-[#174B24] dark:hover:bg-[#8BCB56] transition-colors"
            >
              <Youtube className="w-4 h-4" />
              Watch on YouTube
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Embedded Video Player / Resource Preview */}
        <SurfaceCard padding="p-0" className="overflow-hidden">
          {embedSrc ? (
            <div className="bg-[#111A14] w-full aspect-video relative">
              <iframe
                src={embedSrc}
                title={selectedResource.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="bg-[#EEF5E7] dark:bg-[#19251C] w-full py-12 px-6 flex flex-col items-center justify-center text-center border-b border-[#263229]/10 dark:border-[#354439]">
              <FolderOpen className="w-8 h-8 text-[#398B18] dark:text-[#8BCB56] mb-2" />
              <div className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                {RESOURCE_FORMAT_META.find((f) => f.id === selectedResource.resourceType)?.label ||
                  'Library Resource'}
              </div>
              <p className="text-xs text-[#263229]/70 dark:text-[#B5C1B5] mt-1">
                Open this resource using the external link below.
              </p>
            </div>
          )}

          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EEF5E7] text-[#174B24] dark:bg-[#2B3A30] dark:text-[#A5D977] font-semibold">
                  <Youtube className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                  {selectedResource.sourcePlatform}
                  {selectedResource.isLiveStream ? ' · Live Link' : ''}
                </span>
                <span className="text-[#263229]/70 dark:text-[#B5C1B5] font-medium">
                  Category:{' '}
                  <strong className="text-[#174B24] dark:text-[#F5F7F2]">
                    {selectedResource.category}
                  </strong>
                </span>
              </div>
              <span className="text-xs font-mono-num text-[#263229]/60 dark:text-[#89988B]">
                ID: {selectedResource.youtubeId}
              </span>
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                {selectedResource.title}
              </h2>
              <p className="mt-2 text-sm text-[#263229]/80 dark:text-[#B5C1B5] leading-relaxed">
                {selectedResource.description?.trim()
                  ? selectedResource.description
                  : 'No external video description is stored locally. Watch the video above or open directly on the official NECO Network YouTube channel, or add your own personal study notes below.'}
              </p>
            </div>

            {selectedResource.userNotes && (
              <div className="rounded-xl bg-[#EEF5E7]/65 dark:bg-[#2B3A30]/75 border border-[#398B18]/15 dark:border-[#354439] p-4">
                <div className="text-xs font-semibold text-[#174B24] dark:text-[#A5D977] mb-1">
                  Personal Study Notes
                </div>
                <p className="text-sm text-[#263229] dark:text-[#F5F7F2] whitespace-pre-line">
                  {selectedResource.userNotes}
                </p>
              </div>
            )}

            <PrototypeNotice>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span>
                  If embedded playback is unavailable or restricted in your browser, watch directly on YouTube. Videos are streamed via official YouTube URLs and are never copied or downloaded.
                </span>
                <a
                  href={selectedResource.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#398B18] dark:text-[#A5D977] hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-1"
                >
                  Open {selectedResource.externalUrl}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </PrototypeNotice>
          </div>
        </SurfaceCard>

        {/* Quick switcher for the other supplied videos */}
        <div>
          <h3 className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">
            More from NECO Network ({resources.length} Supplied Videos)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentlyAddedResources
              .filter((r) => r.id !== selectedResource.id)
              .map((item) => (
                <MediaResourceCard
                  key={item.id}
                  item={item}
                  onSelect={openVideoDetail}
                  onToggleSave={toggleSaveResource}
                />
              ))}
          </div>
        </div>

        {/* Local Edit Modal (also mounted inside detail view) */}
        <Modal
          open={Boolean(editingResource)}
          onClose={() => setEditingResource(null)}
          title="Edit Local Video Details & Study Notes"
        >
          <form onSubmit={saveLocalMetadata} className="space-y-4">
            <p className="text-xs text-[#263229]/70 dark:text-[#B5C1B5]">
              Edits are saved only in your local browser storage and never alter the official YouTube source URL.
            </p>
            <div>
              <label
                htmlFor="neco-edit-title"
                className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1"
              >
                Title
              </label>
              <input
                id="neco-edit-title"
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="neco-edit-category"
                className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1"
              >
                Category
              </label>
              <input
                id="neco-edit-category"
                type="text"
                value={draftCategory}
                onChange={(e) => setDraftCategory(e.target.value)}
                placeholder="e.g. Teaching, Intentional Living, Study"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="neco-edit-desc"
                className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1"
              >
                Summary / Description (Optional)
              </label>
              <textarea
                id="neco-edit-desc"
                rows={2}
                value={draftDescription}
                onChange={(e) => setDraftDescription(e.target.value)}
                placeholder="Add a brief summary for your personal library..."
                className="w-full px-3.5 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
              />
            </div>
            <div>
              <label
                htmlFor="neco-edit-notes"
                className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1"
              >
                Personal Study Notes
              </label>
              <textarea
                id="neco-edit-notes"
                rows={3}
                value={draftNotes}
                onChange={(e) => setDraftNotes(e.target.value)}
                placeholder="Record key takeaways or timestamps..."
                className="w-full px-3.5 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <ActionButton variant="ghost" onClick={() => setEditingResource(null)}>
                Cancel
              </ActionButton>
              <ActionButton type="submit">Save Details</ActionButton>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  // NECO NETWORK LANDING & BROWSING VIEW
  return (
    <div className="space-y-6">
      <SectionHeader
        title="NECO Network"
        subtitle="Official media library space inside Transformation connecting directly to the NECO Network YouTube channel and supplied video teachings."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <ActionButton
              variant="secondary"
              size="sm"
              onClick={() => browseRef.current?.scrollIntoView({ behavior: 'smooth' })}
            >
              Browse Videos
            </ActionButton>
            <a
              href={NECO_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 font-medium rounded-xl px-4 py-2 text-xs min-h-[36px] bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14] hover:bg-[#174B24] dark:hover:bg-[#8BCB56] transition-colors whitespace-nowrap"
            >
              <Youtube className="w-4 h-4" />
              Visit YouTube Channel
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        }
      />

      {/* Channel Landing Hero */}
      <SurfaceCard tone="sage" className="p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="relative shrink-0">
              <BrandLogo size={56} />
              <span
                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg bg-[#174B24] dark:bg-[#111A14] border border-white dark:border-[#354439] flex items-center justify-center"
                aria-hidden="true"
              >
                <Youtube className="w-3.5 h-3.5 text-red-400" />
              </span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xl font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                  NECO Network
                </h3>
                <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-medium bg-white dark:bg-[#19251C] text-[#174B24] dark:text-[#A5D977] border border-[#398B18]/20 dark:border-[#354439]">
                  @neconetwork
                </span>
              </div>
              <p className="mt-1.5 text-sm text-[#263229]/80 dark:text-[#B5C1B5] max-w-2xl leading-relaxed">
                Access curated NECO Network videos directly within Transformation. Select any video below to watch in-app via YouTube embed or open the official NECO Network YouTube channel.
              </p>
              <p className="mt-2 text-xs text-[#263229]/65 dark:text-[#89988B]">
                Official Channel:{' '}
                <a
                  href={NECO_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#398B18] dark:text-[#A5D977] hover:underline"
                >
                  {NECO_CHANNEL_URL}
                </a>
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
            <a
              href={NECO_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 font-medium rounded-xl px-4 py-2.5 text-sm min-h-[42px] bg-[#174B24] dark:bg-[#70B92C] text-white dark:text-[#111A14] hover:bg-[#398B18] dark:hover:bg-[#8BCB56] transition-colors whitespace-nowrap"
            >
              <Youtube className="w-4 h-4" />
              Visit YouTube Channel
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <ActionButton
              variant="secondary"
              size="sm"
              className="bg-white dark:bg-[#223027]"
              onClick={() => browseRef.current?.scrollIntoView({ behavior: 'smooth' })}
            >
              Browse {resources.length} Supplied Videos
            </ActionButton>
          </div>
        </div>
      </SurfaceCard>

      {/* Featured Video Section */}
      {featuredResource && (
        <section aria-label="Featured Video" className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">
              Featured Video
            </h3>
            <span className="text-xs text-[#263229]/60 dark:text-[#89988B]">
              Official YouTube Embed
            </span>
          </div>

          <SurfaceCard padding="p-0" className="overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-6 p-4 bg-[#EEF5E7]/45 dark:bg-[#19251C]">
                <button
                  type="button"
                  onClick={() => openVideoDetail(featuredResource)}
                  className="w-full text-left cursor-pointer rounded-xl overflow-hidden block"
                >
                  <ResourceThumbnail item={featuredResource} />
                </button>
              </div>
              <div className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#398B18] dark:text-[#A5D977]">
                    <span>Featured</span>
                    <span>·</span>
                    <span>{featuredResource.sourcePlatform}</span>
                    {featuredResource.category !== 'Unassigned' && (
                      <>
                        <span>·</span>
                        <span>{featuredResource.category}</span>
                      </>
                    )}
                  </div>
                  <h4 className="mt-1.5 text-xl font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                    {featuredResource.title}
                  </h4>
                  <p className="mt-2 text-sm text-[#263229]/80 dark:text-[#B5C1B5] leading-relaxed">
                    {featuredResource.description?.trim()
                      ? featuredResource.description
                      : 'Open the video detail view to stream via YouTube embed, add personal study notes, or open directly on YouTube.'}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#263229]/10 dark:border-[#354439] flex flex-wrap items-center gap-2.5">
                  <ActionButton size="sm" onClick={() => openVideoDetail(featuredResource)}>
                    <Play className="w-3.5 h-3.5" />
                    Watch Video
                  </ActionButton>
                  <a
                    href={featuredResource.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 font-medium rounded-xl px-3.5 py-2 text-xs min-h-[36px] bg-[#EEF5E7] dark:bg-[#2B3A30] text-[#174B24] dark:text-[#F5F7F2] border border-[#398B18]/20 dark:border-[#354439] hover:bg-[#E1EED6] dark:hover:bg-[#354439] transition-colors"
                  >
                    Watch on YouTube
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <ActionButton
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleSaveResource(featuredResource.id)}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    {featuredResource.saved ? 'Saved' : 'Save'}
                  </ActionButton>
                </div>
              </div>
            </div>
          </SurfaceCard>
        </section>
      )}

      {/* Browsing Interface & Extensible Resource Types */}
      <section ref={browseRef} aria-label="NECO Network Library Browser" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">
              Recently Added & Library Catalogue
            </h3>
            <p className="text-xs text-[#263229]/65 dark:text-[#89988B]">
              Filter by resource format, category, or search your NECO Network video library.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#263229]/45 dark:text-[#89988B] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search NECO Network resources..."
              aria-label="Search NECO Network resources"
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-[#263229] dark:text-[#F5F7F2] text-xs"
            />
          </div>
        </div>

        {/* Extensible Media Resource Formats Bar */}
        <div className="flex items-center gap-1.5 t-tab-strip pb-1">
          {RESOURCE_FORMAT_META.map((fmt) => {
            const Icon = fmt.icon;
            const count =
              fmt.id === 'all'
                ? resources.length
                : resources.filter((r) => r.resourceType === fmt.id).length;
            const active = selectedFormat === fmt.id;
            return (
              <button
                key={fmt.id}
                type="button"
                onClick={() => setSelectedFormat(fmt.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#398B18] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                    : 'bg-white border border-[#263229]/10 text-[#263229]/75 hover:bg-[#EEF5E7] dark:bg-[#223027] dark:border-[#354439] dark:text-[#B5C1B5] dark:hover:bg-[#2B3A30]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{fmt.label}</span>
                <span className="font-mono-num opacity-80">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Category & Saved Filter Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {availableCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#EEF5E7] text-[#174B24] border border-[#398B18]/30 dark:bg-[#2B3A30] dark:text-[#A5D977] dark:border-[#70B92C]/40'
                    : 'bg-transparent text-[#263229]/70 hover:bg-[#EEF5E7]/60 dark:text-[#B5C1B5] dark:hover:bg-[#223027]'
                }`}
              >
                {cat === 'Unassigned' ? 'Uncategorised' : cat}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setSavedOnly((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 border cursor-pointer ${
              savedOnly
                ? 'bg-[#EEF5E7] border-[#398B18] text-[#174B24] dark:bg-[#2B3A30] dark:border-[#70B92C] dark:text-[#A5D977]'
                : 'bg-white border-[#263229]/10 text-[#263229]/75 dark:bg-[#223027] dark:border-[#354439] dark:text-[#B5C1B5]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            Saved Only
          </button>
        </div>

        {/* Grid or Empty State */}
        {filteredResources.length === 0 ? (
          <EmptyState
            icon={<Film className="w-5 h-5" />}
            title={
              selectedFormat !== 'all' && selectedFormat !== 'video_teaching'
                ? `No ${RESOURCE_FORMAT_META.find((f) => f.id === selectedFormat)?.label} Added to NECO Network Yet`
                : 'No Matching NECO Network Videos'
            }
            description={
              selectedFormat === 'ebook'
                ? 'NECO Network e-books are not populated in this view yet. You can explore Transformation’s sample books in the Ebook Library tab.'
                : selectedFormat !== 'all' && selectedFormat !== 'video_teaching'
                ? 'This library format is ready in the Transformation resource architecture for future additions when supplied.'
                : 'Try adjusting your search query or clearing your active filters to view all supplied videos.'
            }
            action={
              <div className="flex flex-wrap items-center justify-center gap-2">
                {selectedFormat === 'ebook' && (
                  <ActionButton size="sm" onClick={() => setLibrarySection('ebooks')}>
                    Open Ebook Library
                  </ActionButton>
                )}
                <ActionButton variant="secondary" size="sm" onClick={resetFilters}>
                  Show All Supplied Videos
                </ActionButton>
              </div>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredResources.map((item) => (
              <MediaResourceCard
                key={item.id}
                item={item}
                onSelect={openVideoDetail}
                onToggleSave={toggleSaveResource}
              />
            ))}
          </div>
        )}
      </section>

      <PrototypeNotice>
        Library Architecture Note: The three supplied YouTube videos are rendered using their exact official URLs without automatic YouTube channel syncing or invented metadata. Future NECO Network e-books, PDF study documents, audio messages, articles, and playlists share this unified card and detail structure.
      </PrototypeNotice>
    </div>
  );
}
