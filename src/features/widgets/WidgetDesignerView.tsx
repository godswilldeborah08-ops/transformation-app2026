import React from 'react';
import { ArrowDown, ArrowUp, Check, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ALL_SHORTCUTS } from '../../data/shortcutsMeta';
import {
  BrandLogo,
  ProgressBar,
  PrototypeNotice,
  SectionHeader,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { ShortcutId } from '../../types/transformation';

export function WidgetDesignerView() {
  const { state, setState, openShortcut, notify } = useApp();
  const cfg = state.widgetConfig;

  const limit = cfg.activeSize === 'small' ? 4 : cfg.activeSize === 'medium' ? 8 : 12;
  const displayedShortcuts = cfg.shortcuts.slice(0, limit);

  const todayIso = new Date().toISOString().split('T')[0];
  const waterMl = state.waterLogs
    .filter((w) => w.date === todayIso)
    .reduce((s, w) => s + w.amountMl, 0);

  const toggleShortcut = (id: ShortcutId) => {
    setState((prev) => {
      const exists = prev.widgetConfig.shortcuts.includes(id);
      const next = exists
        ? prev.widgetConfig.shortcuts.filter((s) => s !== id)
        : [...prev.widgetConfig.shortcuts, id];
      return {
        ...prev,
        widgetConfig: { ...prev.widgetConfig, shortcuts: next },
      };
    });
  };

  const moveShortcut = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= cfg.shortcuts.length) return;
    const copy = [...cfg.shortcuts];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setState((prev) => ({
      ...prev,
      widgetConfig: { ...prev.widgetConfig, shortcuts: copy },
    }));
    notify('Widget shortcut order updated');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Home-Screen Widget System"
        subtitle="Configure and preview Small (4 icons), Medium (up to 8 icons), and Large (up to 12 icons + optional progress) layouts."
      />

      <PrototypeNotice>
        Web Configurator Notice: This is an interactive website-based widget designer and preview. Native iOS and Android home-screen widget installation requires the dedicated mobile applications.
      </PrototypeNotice>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Live Device Widget Preview */}
        <SurfaceCard tone="sage" className="lg:col-span-6 flex flex-col items-center justify-center p-6 sm:p-8">
          <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#19251C] rounded-xl border border-[#263229]/10 dark:border-[#354439] mb-6">
            {(
              [
                { id: 'small', label: 'Small (4)' },
                { id: 'medium', label: 'Medium (8)' },
                { id: 'large', label: 'Large (12)' },
              ] as const
            ).map((sz) => (
              <button
                key={sz.id}
                type="button"
                onClick={() =>
                  setState((prev) => ({
                    ...prev,
                    widgetConfig: { ...prev.widgetConfig, activeSize: sz.id },
                  }))
                }
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  cfg.activeSize === sz.id
                    ? 'bg-[#398B18] text-white dark:bg-[#70B92C] dark:text-[#111A14]'
                    : 'text-[#174B24] dark:text-[#B5C1B5]'
                }`}
              >
                {sz.label}
              </button>
            ))}
          </div>

          {/* Widget Frame */}
          <div
            className={`w-full bg-[#FFFBEA] dark:bg-[#111A14] rounded-3xl border border-[#263229]/15 dark:border-[#354439] shadow-md p-5 transition-all ${
              cfg.activeSize === 'small' ? 'max-w-[260px]' : 'max-w-[400px]'
            }`}
          >
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <BrandLogo size={24} />
                <span className="font-display text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2]">Transformation</span>
              </div>
              <span className="text-[10px] font-mono-num text-[#398B18] dark:text-[#A5D977] font-medium capitalize">
                {cfg.activeSize} Widget
              </span>
            </div>

            <div
              className={`grid gap-2.5 ${
                cfg.activeSize === 'small' ? 'grid-cols-2' : 'grid-cols-4'
              }`}
            >
              {displayedShortcuts.map((id) => {
                const meta = ALL_SHORTCUTS.find((s) => s.id === id);
                if (!meta) return null;
                const Icon = meta.icon;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => openShortcut(id)}
                    className="flex flex-col items-center gap-1.5 p-2 rounded-2xl bg-white dark:bg-[#223027] border border-[#263229]/10 dark:border-[#354439] hover:border-[#398B18] dark:hover:border-[#70B92C] transition-colors cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-xl bg-[#EEF5E7] dark:bg-[#2B3A30] text-[#398B18] dark:text-[#A5D977] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-medium text-[#174B24] dark:text-[#F5F7F2] truncate w-full text-center">
                      {meta.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {cfg.activeSize === 'large' && cfg.showLargeProgress && (
              <div className="mt-4 pt-3 border-t border-[#263229]/10 dark:border-[#354439]">
                <div className="flex items-center justify-between text-[11px] font-mono-num text-[#174B24] dark:text-[#B5C1B5] mb-1">
                  <span>Daily Hydration</span>
                  <span>{waterMl} / {state.user.preferences.waterTargetMl} ml</span>
                </div>
                <ProgressBar value={waterMl} max={state.user.preferences.waterTargetMl} height="h-1.5" />
              </div>
            )}
          </div>
        </SurfaceCard>

        {/* Shortcut Selection & Reordering */}
        <SurfaceCard className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">
              Select & Reorder Shortcuts ({cfg.shortcuts.length}/12)
            </h3>
            {cfg.activeSize === 'large' && (
              <label className="flex items-center gap-2 text-xs text-[#174B24] dark:text-[#B5C1B5] cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.showLargeProgress}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      widgetConfig: { ...prev.widgetConfig, showLargeProgress: e.target.checked },
                    }))
                  }
                  className="accent-[#398B18] dark:accent-[#70B92C]"
                />
                Show Compact Progress
              </label>
            )}
          </div>

          <div className="divide-y divide-[#263229]/10 dark:divide-[#354439] max-h-80 overflow-y-auto">
            {cfg.shortcuts.map((id, idx) => {
              const meta = ALL_SHORTCUTS.find((s) => s.id === id);
              if (!meta) return null;
              const Icon = meta.icon;
              return (
                <div key={id} className="py-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono-num text-xs text-[#263229]/50 dark:text-[#89988B] w-5">{idx + 1}.</span>
                    <Icon className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56]" />
                    <span className="text-xs font-medium text-[#174B24] dark:text-[#F5F7F2]">{meta.label}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveShortcut(idx, -1)}
                      disabled={idx === 0}
                      className="p-1.5 rounded-lg text-[#263229] dark:text-[#B5C1B5] hover:bg-[#EEF5E7] dark:hover:bg-[#2B3A30] disabled:opacity-30 cursor-pointer"
                      aria-label="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveShortcut(idx, 1)}
                      disabled={idx === cfg.shortcuts.length - 1}
                      className="p-1.5 rounded-lg text-[#263229] dark:text-[#B5C1B5] hover:bg-[#EEF5E7] dark:hover:bg-[#2B3A30] disabled:opacity-30 cursor-pointer"
                      aria-label="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleShortcut(id)}
                      className="px-2 py-1 rounded-lg text-[11px] text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {ALL_SHORTCUTS.some((s) => !cfg.shortcuts.includes(s.id)) && (
            <div className="pt-3 border-t border-[#263229]/10 dark:border-[#354439]">
              <div className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2">Available Shortcuts</div>
              <div className="flex flex-wrap gap-2">
                {ALL_SHORTCUTS.filter((s) => !cfg.shortcuts.includes(s.id)).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleShortcut(s.id)}
                    className="px-3 py-1.5 rounded-xl bg-[#EEF5E7] dark:bg-[#2B3A30] text-[#174B24] dark:text-[#A5D977] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {cfg.shortcuts.length === 12 && (
            <div className="text-xs text-[#398B18] dark:text-[#A5D977] flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              All 12 proposed Transformation shortcuts are included.
            </div>
          )}
        </SurfaceCard>
      </div>
    </div>
  );
}
