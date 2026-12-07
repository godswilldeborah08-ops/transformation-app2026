import React, { useState } from 'react';
import { Award, BookOpen, Calendar, FileText, Film, Megaphone } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ActionButton,
  Modal,
  PrototypeNotice,
  SectionHeader,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { LegacyResource } from '../../types/transformation';

export function LegacyCentreView() {
  const { state } = useApp();
  const [tab, setTab] = useState<'about' | 'timeline' | 'teachings' | 'publications' | 'media' | 'updates'>('about');
  const [mediaFilter, setMediaFilter] = useState<string>('All');
  const [selectedResource, setSelectedResource] = useState<LegacyResource | null>(null);

  const teachings = state.legacyResources.filter((r) => r.type === 'Teaching');
  const publications = state.legacyResources.filter((r) => r.type === 'Publication');
  const mediaItems = state.legacyResources.filter((r) =>
    ['Interview', 'Video', 'Audio', 'Photograph', 'Historical'].includes(r.type)
  );

  return (
    <div className="space-y-6">
      {/* Dedicated Legacy Centre Header */}
      <SurfaceCard padding="p-0" className="overflow-hidden border-[#174B24]/20 dark:border-[#354439]">
        <div className="bg-[#174B24] dark:bg-[#19251C] text-white p-6 sm:p-8 border-b border-transparent dark:border-[#354439]">
          <div className="text-xs font-medium text-[#EEF5E7]/80 dark:text-[#A5D977] mb-2">
            Division Eight · Legacy & Leadership Archive
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            {/* Dignified monogrammed portrait placeholder awaiting owner-approved photograph */}
            <div className="w-20 h-20 rounded-2xl bg-[#FFFBEA]/12 dark:bg-[#223027] border border-white/25 dark:border-[#354439] flex flex-col items-center justify-center shrink-0">
              <span className="font-display text-2xl font-semibold text-[#FFFBEA] dark:text-[#F5F7F2]">DO</span>
              <span className="text-[9px] text-[#EEF5E7]/70 dark:text-[#89988B]">Archive</span>
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-semibold text-white dark:text-[#F5F7F2]">
                The Legacy Centre — {state.legacyBio.name}
              </h1>
              <p className="text-sm text-[#EEF5E7]/85 dark:text-[#B5C1B5] mt-1 max-w-2xl">
                {state.legacyBio.subtitle}
              </p>
            </div>
          </div>
        </div>

        <div className="px-5 py-3 bg-white dark:bg-[#223027] flex items-center gap-1.5 t-tab-strip">
          {[
            { id: 'about', label: 'About & Biography' },
            { id: 'timeline', label: 'Timeline & Milestones' },
            { id: 'teachings', label: 'Teachings & Messages' },
            { id: 'publications', label: 'Publications' },
            { id: 'media', label: 'Media Archive' },
            { id: 'updates', label: 'Updates & Announcements' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t.id
                  ? 'bg-[#398B18] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                  : 'text-[#174B24] hover:bg-[#EEF5E7] dark:text-[#B5C1B5] dark:hover:bg-[#2B3A30] dark:hover:text-[#F5F7F2]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </SurfaceCard>

      <PrototypeNotice>
        Archival Content Notice: The Legacy Centre is a distinct division within Transformation dedicated to Pastor Daniel Onuoha. Approved biographical text, photographs, and authorised recordings will replace these clearly marked placeholders upon final owner verification.
      </PrototypeNotice>

      {tab === 'about' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <SurfaceCard>
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2">Biography & Personal Background</h3>
            <p className="text-sm text-[#263229]/85 dark:text-[#B5C1B5] leading-relaxed">{state.legacyBio.overview}</p>
          </SurfaceCard>
          <SurfaceCard>
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2">Vision & Leadership Philosophy</h3>
            <p className="text-sm text-[#263229]/85 dark:text-[#B5C1B5] leading-relaxed">{state.legacyBio.visionPhilosophy}</p>
          </SurfaceCard>
          <SurfaceCard>
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2">Leadership Journey</h3>
            <p className="text-sm text-[#263229]/85 dark:text-[#B5C1B5] leading-relaxed">{state.legacyBio.leadershipJourney}</p>
          </SurfaceCard>
          <SurfaceCard>
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2">Ministry Journey</h3>
            <p className="text-sm text-[#263229]/85 dark:text-[#B5C1B5] leading-relaxed">{state.legacyBio.ministryJourney}</p>
          </SurfaceCard>
        </div>
      )}

      {tab === 'timeline' && (
        <SurfaceCard>
          <SectionHeader
            title="Biography & Leadership Timeline"
            subtitle="Significant milestones across personal background, leadership development, ministry history, and publications."
          />
          <div className="space-y-4">
            {state.legacyMilestones.map((m) => (
              <div key={m.id} className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-5 pb-4 border-b border-[#263229]/10 dark:border-[#354439] last:border-b-0">
                <div className="w-20 shrink-0 font-mono-num text-sm font-semibold text-[#398B18] dark:text-[#A5D977]">
                  {m.year}
                </div>
                <div>
                  <div className="text-xs text-[#263229]/60 dark:text-[#89988B]">{m.category}</div>
                  <h4 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mt-0.5">{m.title}</h4>
                  <p className="text-sm text-[#263229]/80 dark:text-[#B5C1B5] mt-1 leading-relaxed">{m.description}</p>
                </div>
              </div>
            ))}
          </div>
        </SurfaceCard>
      )}

      {tab === 'teachings' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {teachings.map((item) => (
            <SurfaceCard key={item.id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-[#398B18] dark:text-[#A5D977] font-medium mb-1">
                  <span>{item.featured ? 'Featured Teaching' : 'Selected Teaching'}</span>
                  <span className="font-mono-num">{item.year}</span>
                </div>
                <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">{item.title}</h3>
                <p className="text-xs text-[#263229]/80 dark:text-[#B5C1B5] mt-2 leading-relaxed">{item.summary}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#263229]/10 dark:border-[#354439] flex items-center justify-between">
                <span className="text-xs text-[#263229]/60 dark:text-[#89988B] font-mono-num">{item.durationOrPages}</span>
                <ActionButton size="sm" variant="secondary" onClick={() => setSelectedResource(item)}>
                  <BookOpen className="w-3.5 h-3.5" />
                  View Notes
                </ActionButton>
              </div>
            </SurfaceCard>
          ))}
        </div>
      )}

      {tab === 'publications' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {publications.map((pub) => (
            <SurfaceCard key={pub.id} tone="cream" className="flex flex-col justify-between">
              <div>
                <div className="text-xs font-medium text-[#398B18] dark:text-[#A5D977] font-mono-num">
                  Authorised Publication · {pub.year}
                </div>
                <h3 className="text-lg font-semibold text-[#174B24] dark:text-[#F5F7F2] mt-1">{pub.title}</h3>
                <p className="text-sm text-[#263229]/80 dark:text-[#B5C1B5] mt-2 leading-relaxed">{pub.summary}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#263229]/10 dark:border-[#354439] flex items-center justify-between">
                <span className="text-xs text-[#263229]/65 dark:text-[#89988B] font-mono-num">{pub.durationOrPages}</span>
                <ActionButton size="sm" onClick={() => setSelectedResource(pub)}>
                  <FileText className="w-3.5 h-3.5" />
                  Read Overview
                </ActionButton>
              </div>
            </SurfaceCard>
          ))}
        </div>
      )}

      {tab === 'media' && (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 t-tab-strip pb-1">
            {['All', 'Interview', 'Video', 'Audio', 'Photograph', 'Historical'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setMediaFilter(f)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer ${
                  mediaFilter === f
                    ? 'bg-[#398B18] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                    : 'bg-white border border-[#263229]/10 text-[#174B24] dark:bg-[#223027] dark:border-[#354439] dark:text-[#B5C1B5]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mediaItems
              .filter((m) => mediaFilter === 'All' || m.type === mediaFilter)
              .map((m) => (
                <SurfaceCard key={m.id}>
                  <div className="flex items-center justify-between text-xs text-[#398B18] dark:text-[#A5D977] font-medium mb-1">
                    <span className="flex items-center gap-1.5">
                      <Film className="w-3.5 h-3.5" />
                      {m.type}
                    </span>
                    <span className="font-mono-num">{m.year}</span>
                  </div>
                  <h4 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">{m.title}</h4>
                  <p className="text-xs text-[#263229]/80 dark:text-[#B5C1B5] mt-1.5 leading-relaxed">{m.summary}</p>
                  <div className="mt-3 flex items-center justify-between text-xs text-[#263229]/60 dark:text-[#89988B]">
                    <span>{m.durationOrPages}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedResource(m)}
                      className="text-[#398B18] dark:text-[#A5D977] font-semibold hover:underline cursor-pointer"
                    >
                      Open Archive Record →
                    </button>
                  </div>
                </SurfaceCard>
              ))}
          </div>
        </div>
      )}

      {tab === 'updates' && (
        <div className="space-y-3">
          {state.legacyAnnouncements.map((ann) => (
            <SurfaceCard key={ann.id}>
              <div className="flex items-center gap-2 text-xs text-[#398B18] dark:text-[#A5D977] font-medium">
                <Megaphone className="w-3.5 h-3.5" />
                <span>{ann.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> {ann.date}
                </span>
              </div>
              <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mt-1">{ann.title}</h3>
              <p className="text-sm text-[#263229]/80 dark:text-[#B5C1B5] mt-1.5 leading-relaxed">{ann.body}</p>
            </SurfaceCard>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selectedResource)}
        onClose={() => setSelectedResource(null)}
        title={selectedResource?.title || 'Archive Record'}
      >
        {selectedResource && (
          <div className="space-y-4">
            <div className="text-xs text-[#398B18] dark:text-[#A5D977] font-medium flex items-center gap-2">
              <Award className="w-4 h-4" />
              <span>{selectedResource.type} · {selectedResource.year} · {selectedResource.durationOrPages}</span>
            </div>
            <p className="text-sm text-[#263229] dark:text-[#F5F7F2] leading-relaxed">{selectedResource.summary}</p>
            <PrototypeNotice>
              Placeholder archival record. Final authorised media streams and documents will load from The Legacy Centre repository once uploaded by an authorised curator.
            </PrototypeNotice>
            <ActionButton className="w-full" onClick={() => setSelectedResource(null)}>
              Close
            </ActionButton>
          </div>
        )}
      </Modal>
    </div>
  );
}
