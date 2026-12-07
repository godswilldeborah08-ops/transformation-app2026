import React from 'react';
import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppearanceMode } from '../../styles/theme';
import { SurfaceCard } from '../../components/ui/Primitives';

const APPEARANCE_OPTIONS: {
  id: AppearanceMode;
  label: string;
  description: string;
  icon: typeof Sun;
}[] = [
  {
    id: 'light',
    label: 'Light Mode',
    description: 'Warm ivory canvas with calm botanical green accents.',
    icon: Sun,
  },
  {
    id: 'dark',
    label: 'Dark Mode',
    description: 'Deep forest surfaces designed for low-light focus.',
    icon: Moon,
  },
  {
    id: 'system',
    label: 'System Default',
    description: 'Automatically matches your device appearance setting.',
    icon: Monitor,
  },
];

export function AppearanceSettingsCard() {
  const { appearanceMode, resolvedTheme, setAppearanceMode } = useApp();

  return (
    <SurfaceCard className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">
            Appearance
          </h3>
          <p className="text-xs text-[#263229]/65 dark:text-[#B5C1B5] mt-0.5">
            Choose how Transformation looks across all devices. Currently active:{' '}
            <span className="font-medium text-[#398B18] dark:text-[#A5D977] capitalize">
              {resolvedTheme}
            </span>
            {appearanceMode === 'system' ? ' (from device)' : ''}.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5" role="radiogroup" aria-label="Appearance mode">
        {APPEARANCE_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const selected = appearanceMode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setAppearanceMode(opt.id)}
              className={`group text-left rounded-2xl border p-3.5 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398B18] dark:focus-visible:outline-[#A5D977] ${
                selected
                  ? 'border-[#398B18] dark:border-[#70B92C] bg-[#EEF5E7]/70 dark:bg-[#2B3A30]'
                  : 'border-[#263229]/12 dark:border-[#354439] bg-white dark:bg-[#19251C] hover:border-[#398B18]/40 dark:hover:border-[#70B92C]/50'
              }`}
            >
              {/* Miniature Visual Theme Preview */}
              <div className="h-20 rounded-xl border border-[#263229]/10 dark:border-[#354439] overflow-hidden mb-3 relative">
                {opt.id === 'light' && (
                  <div className="h-full w-full bg-[#FFFBEA] p-2.5 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-2 rounded-full bg-[#174B24]" />
                      <div className="w-3 h-3 rounded-full bg-[#398B18]" />
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="h-7 rounded-md bg-white border border-[#263229]/10 p-1">
                        <div className="w-6 h-1.5 rounded bg-[#398B18]/70" />
                      </div>
                      <div className="h-7 rounded-md bg-[#EEF5E7] border border-[#263229]/10 p-1">
                        <div className="w-5 h-1.5 rounded bg-[#174B24]/60" />
                      </div>
                    </div>
                  </div>
                )}

                {opt.id === 'dark' && (
                  <div className="h-full w-full bg-[#111A14] p-2.5 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-2 rounded-full bg-[#F5F7F2]" />
                      <div className="w-3 h-3 rounded-full bg-[#70B92C]" />
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="h-7 rounded-md bg-[#223027] border border-[#354439] p-1">
                        <div className="w-6 h-1.5 rounded bg-[#A5D977]" />
                      </div>
                      <div className="h-7 rounded-md bg-[#2B3A30] border border-[#354439] p-1">
                        <div className="w-5 h-1.5 rounded bg-[#B5C1B5]/70" />
                      </div>
                    </div>
                  </div>
                )}

                {opt.id === 'system' && (
                  <div className="h-full w-full grid grid-cols-2">
                    <div className="bg-[#FFFBEA] p-2 flex flex-col justify-between border-r border-[#263229]/10">
                      <div className="w-8 h-1.5 rounded-full bg-[#174B24]" />
                      <div className="h-7 rounded-md bg-white border border-[#263229]/10 p-1">
                        <div className="w-5 h-1.5 rounded bg-[#398B18]" />
                      </div>
                    </div>
                    <div className="bg-[#111A14] p-2 flex flex-col justify-between">
                      <div className="w-8 h-1.5 rounded-full bg-[#F5F7F2]" />
                      <div className="h-7 rounded-md bg-[#223027] border border-[#354439] p-1">
                        <div className="w-5 h-1.5 rounded bg-[#70B92C]" />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      selected
                        ? 'text-[#398B18] dark:text-[#A5D977]'
                        : 'text-[#263229]/60 dark:text-[#89988B]'
                    }`}
                  />
                  <span className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2] truncate">
                    {opt.label}
                  </span>
                </div>
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                    selected
                      ? 'bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14]'
                      : 'border border-[#263229]/20 dark:border-[#354439]'
                  }`}
                >
                  {selected && <Check className="w-3 h-3" />}
                </span>
              </div>

              <p className="mt-1.5 text-xs text-[#263229]/65 dark:text-[#B5C1B5] leading-relaxed">
                {opt.description}
              </p>
            </button>
          );
        })}
      </div>
    </SurfaceCard>
  );
}
