import React, { useState } from 'react';
import { CheckCircle2, Download, Share, Smartphone, WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWA';
import { ActionButton, BrandLogo, Modal, PrototypeNotice, SurfaceCard } from './ui/Primitives';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed t-floating-bottom left-4 z-40 max-w-[calc(100vw-2rem)] sm:max-w-sm rounded-xl border border-amber-400/50 bg-[#174B24] dark:bg-[#223027] text-white dark:text-[#F5F7F2] px-3.5 py-2.5 text-xs shadow-lg flex items-start gap-2.5"
    >
      <WifiOff className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
      <div>
        <div className="font-semibold">Offline Mode — Cached Workspace Active</div>
        <p className="text-[11px] text-[#EEF5E7]/85 dark:text-[#B5C1B5] mt-0.5 leading-snug">
          Local notes, tasks, habits, and planners remain usable offline. YouTube media and external links require internet access.
        </p>
      </div>
    </div>
  );
};

export const PWAInstallButton: React.FC = () => {
  const { notify } = useApp();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleInstall = async () => {
    const result = await install();
    if (result === 'accepted') {
      notify('Installation accepted by browser — finishing app setup');
    } else if (result === 'dismissed') {
      notify('Installation prompt dismissed — you can install anytime later');
    }
  };

  if (isInstallable) {
    return (
      <ActionButton size="sm" onClick={handleInstall}>
        <Download className="w-4 h-4" />
        Install Transformation
      </ActionButton>
    );
  }

  if (isIOS) {
    return (
      <>
        <ActionButton size="sm" variant="secondary" onClick={() => setShowIOSGuide(true)}>
          <Share className="w-4 h-4" />
          Install on iOS Safari
        </ActionButton>
        <Modal
          open={showIOSGuide}
          onClose={() => setShowIOSGuide(false)}
          title="Install on iPhone & iPad"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <BrandLogo size={42} />
              <div>
                <div className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">Transformation</div>
                <div className="text-xs text-[#263229]/65 dark:text-[#89988B]">iOS Home Screen App</div>
              </div>
            </div>
            <ol className="space-y-2 text-xs text-[#263229]/85 dark:text-[#B5C1B5] list-decimal list-inside leading-relaxed">
              <li>Open Transformation directly in <strong>Safari</strong> over HTTPS (not inside an embedded preview frame).</li>
              <li>Tap the <strong>Share</strong> icon in Safari’s toolbar.</li>
              <li>Scroll down and select <strong>Add to Home Screen</strong>, then confirm <strong>Add</strong>.</li>
            </ol>
            <ActionButton className="w-full" size="sm" onClick={() => setShowIOSGuide(false)}>
              Got it
            </ActionButton>
          </div>
        </Modal>
      </>
    );
  }

  return null;
};

export const PWAInstallCard: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isInIframe, isSecureOrigin } = usePWAInstall();
  const isOnline = useOnlineStatus();

  return (
    <SurfaceCard className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <BrandLogo size={40} />
          <div>
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56]" />
              Install Transformation (PWA)
            </h3>
            <p className="text-xs text-[#263229]/65 dark:text-[#B5C1B5]">
              Progressive Web App manifest, official icon suite, and offline shell caching.
            </p>
          </div>
        </div>
        <span
          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
            isInstalled
              ? 'bg-[#EEF5E7] text-[#174B24] dark:bg-[#2B3A30] dark:text-[#A5D977]'
              : 'bg-[#F7F2DF] text-[#263229]/75 dark:bg-[#19251C] dark:text-[#B5C1B5]'
          }`}
        >
          {isInstalled ? 'Installed (Standalone)' : isOnline ? 'Online · Cached Shell' : 'Offline Mode Active'}
        </span>
      </div>

      {isInstalled ? (
        <div className="rounded-xl bg-[#EEF5E7]/75 dark:bg-[#2B3A30] border border-[#398B18]/25 dark:border-[#70B92C]/40 p-3.5 flex items-start gap-2.5 text-xs text-[#174B24] dark:text-[#F5F7F2]">
          <CheckCircle2 className="w-4 h-4 text-[#398B18] dark:text-[#A5D977] shrink-0 mt-0.5" />
          <span>Transformation is currently running in standalone installed mode on this device.</span>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <PWAInstallButton />
          </div>

          {!isInstallable && !isIOS && (
            <PrototypeNotice>
              Browser install prompt unavailable in this context
              {isInIframe
                ? ' (running inside an embedded preview frame). '
                : !isSecureOrigin
                ? ' (requires HTTPS). '
                : '. '}
              Direct PWA installation becomes available once Transformation is opened directly over an HTTPS-hosted production URL in a supported browser (Chrome, Edge, or Android browser).
            </PrototypeNotice>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="rounded-xl bg-[#FFFBEA] dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] p-3">
              <div className="font-semibold text-[#174B24] dark:text-[#F5F7F2]">Web App Manifest</div>
              <div className="text-[11px] text-[#263229]/65 dark:text-[#89988B] mt-0.5">
                Standalone launch, warm ivory splash, official icons
              </div>
            </div>
            <div className="rounded-xl bg-[#FFFBEA] dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] p-3">
              <div className="font-semibold text-[#174B24] dark:text-[#F5F7F2]">Service Worker</div>
              <div className="text-[11px] text-[#263229]/65 dark:text-[#89988B] mt-0.5">
                Caches core app shell and static assets for offline loading
              </div>
            </div>
            <div className="rounded-xl bg-[#FFFBEA] dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] p-3">
              <div className="font-semibold text-[#174B24] dark:text-[#F5F7F2]">Native Apps Roadmap</div>
              <div className="text-[11px] text-[#263229]/65 dark:text-[#89988B] mt-0.5">
                Dedicated Android & iOS builds will follow backend integration
              </div>
            </div>
          </div>
        </div>
      )}
    </SurfaceCard>
  );
};
