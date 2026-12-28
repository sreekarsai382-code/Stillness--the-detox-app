import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { isNativeAndroid } from '../../utils/androidBridge';

interface PWAInstallButtonProps {
  variant?: 'sidebar' | 'header';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Suppress prompt once running inside installed standalone PWA or native Android APK
  if (isInstalled || isNativeAndroid()) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const label = isInstallable
    ? 'Install app'
    : isAndroid
    ? 'Install on Android'
    : isIOS
    ? 'Install on iPhone'
    : 'Install on Android';

  const buttonClasses =
    variant === 'sidebar'
      ? 'w-full h-9 px-3 rounded-xl text-[12.5px] font-medium text-[#1E5E4B] dark:text-[#7EC0AA] bg-[#E8F1ED]/70 dark:bg-[#182A24]/80 hover:bg-[#DCE9E3] dark:hover:bg-[#1E352D] flex items-center gap-2.5 cursor-pointer transition-colors'
      : 'h-8 px-2.5 sm:px-3 rounded-lg border border-[#DCE0E4] dark:border-[#2C3835] bg-white/80 dark:bg-[#131918] hover:border-[#1E5E4B]/50 dark:hover:border-[#7EC0AA]/50 text-[#111417] dark:text-[#F1F5F3] text-[12px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors';

  const guideModal =
    showGuide && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-title"
          >
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] p-6 shadow-xl space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/pwa-192x192.png"
                    alt="Stillness icon"
                    className="w-11 h-11 rounded-xl border border-[#E2E5E8] dark:border-[#232D2B] shrink-0"
                  />
                  <div>
                    <h3
                      id="pwa-install-title"
                      className="text-[17px] font-bold text-[#111417] dark:text-[#F1F5F3]"
                    >
                      {isIOS ? 'Install Stillness on iPhone / iPad' : 'Install Stillness on Android'}
                    </h3>
                    <p className="text-[12.5px] text-[#555D66] dark:text-[#98A6A2]">
                      Offline app · Adaptive launcher icon · Quick shortcuts
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Close install instructions"
                  className="p-1.5 rounded-lg text-[#555D66] dark:text-[#98A6A2] hover:bg-[#ECEEF0] dark:hover:bg-white/5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isIOS ? (
                <ol className="space-y-2.5 text-[13.5px] text-[#333A42] dark:text-[#C8D3CF] leading-relaxed">
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono text-[12px] font-semibold px-1.5 py-0.5 rounded bg-[#E8F1ED] dark:bg-[#182A24] text-[#154336] dark:text-[#89C2AE] shrink-0">
                      1
                    </span>
                    <span>
                      Open Stillness in <strong>Safari</strong>, then tap the{' '}
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Share className="w-3.5 h-3.5" /> Share
                      </span>{' '}
                      button in the toolbar.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono text-[12px] font-semibold px-1.5 py-0.5 rounded bg-[#E8F1ED] dark:bg-[#182A24] text-[#154336] dark:text-[#89C2AE] shrink-0">
                      2
                    </span>
                    <span>
                      Scroll down and tap <strong>Add to Home Screen</strong>, then confirm{' '}
                      <strong>Add</strong>.
                    </span>
                  </li>
                </ol>
              ) : (
                <ol className="space-y-2.5 text-[13.5px] text-[#333A42] dark:text-[#C8D3CF] leading-relaxed">
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono text-[12px] font-semibold px-1.5 py-0.5 rounded bg-[#E8F1ED] dark:bg-[#182A24] text-[#154336] dark:text-[#89C2AE] shrink-0">
                      1
                    </span>
                    <span>
                      Open the direct app link in <strong>Android Chrome</strong> (not inside a
                      preview frame).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono text-[12px] font-semibold px-1.5 py-0.5 rounded bg-[#E8F1ED] dark:bg-[#182A24] text-[#154336] dark:text-[#89C2AE] shrink-0">
                      2
                    </span>
                    <span>
                      Tap the <strong>⋮ menu</strong> (top-right) and choose{' '}
                      <strong>Install app</strong> (or <strong>Add to Home screen</strong>).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono text-[12px] font-semibold px-1.5 py-0.5 rounded bg-[#E8F1ED] dark:bg-[#182A24] text-[#154336] dark:text-[#89C2AE] shrink-0">
                      3
                    </span>
                    <span>
                      Launch from your Android app drawer—breathing rituals, 90s urge wave, ambient
                      audio, and logs run offline, and long-pressing the icon gives quick shortcuts.
                    </span>
                  </li>
                  <li className="pt-1 text-[12px] text-[#555D66] dark:text-[#98A6A2]">
                    Want native app blocking via USB cable? Export the project on your laptop, run{' '}
                    <code className="font-mono">npm run android:sync</code>, and install from{' '}
                    <strong>Android Studio</strong> (<code className="font-mono">adb install</code>).
                  </li>
                </ol>
              )}

              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  className="h-9 px-4 rounded-xl bg-[#1E5E4B] hover:bg-[#154336] dark:bg-[#7EC0AA] dark:hover:bg-[#95CEBA] text-white dark:text-[#0B0F0E] text-[13px] font-semibold cursor-pointer transition-colors"
                >
                  Got it
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={label}
        title={label}
        className={buttonClasses}
      >
        {isInstallable ? (
          <Download className="w-3.5 h-3.5 shrink-0 text-[#1E5E4B] dark:text-[#7EC0AA]" />
        ) : (
          <Smartphone className="w-3.5 h-3.5 shrink-0 text-[#1E5E4B] dark:text-[#7EC0AA]" />
        )}
        <span className={variant === 'header' ? 'hidden sm:inline' : ''}>{label}</span>
      </button>
      {guideModal}
    </>
  );
};
