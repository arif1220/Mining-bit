import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'compact',
}) => {
  const { isInstalled, isIOS, install } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    const result = await install();
    if (result === 'unavailable') {
      setGuideOpen(true);
    }
  };

  return (
    <>
      {variant === 'compact' ? (
        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          onClick={handleInstallClick}
          className="bn-3d-btn inline-flex h-8 sm:h-9 items-center gap-1 rounded-lg bg-[#F0B90B] px-2.5 sm:px-3 text-[11px] font-bold text-[#0B0E11] hover:bg-[#FCD535] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Install</span>
        </motion.button>
      ) : (
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.985 }}
          onClick={handleInstallClick}
          className="bn-3d-gold-card bn-sheen-overlay flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            {!iconFailed ? (
              <img
                src="/src/assets/images/btc_pool_app_icon_1796075475066.jpg"
                alt="Bitcoin Mining Pool App Icon"
                referrerPolicy="no-referrer"
                onError={() => setIconFailed(true)}
                className="h-10 w-10 rounded-xl border border-[#F0B90B]/50 object-cover shadow-[0_6px_14px_rgba(240,185,11,0.28)]"
              />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F0B90B]/50 bg-[#1E2329] font-display text-lg font-bold text-[#F0B90B]">
                ₿
              </span>
            )}
            <div>
              <p className="text-xs font-bold tracking-wide text-[#EAECEF]">
                INSTALL APP (MOBILE & PC)
              </p>
              <p className="text-[11px] text-[#848E9C]">
                Add 3D Binance-style app to Home Screen or Desktop
              </p>
            </div>
          </div>
          <span className="bn-3d-btn rounded-lg bg-[#F0B90B] px-3 py-1.5 text-[11px] font-bold text-[#0B0E11] shrink-0">
            Install
          </span>
        </motion.button>
      )}

      {guideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bn-3d-card w-full max-w-sm rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#2B3139] pb-3">
              <div className="flex items-center gap-2.5">
                {!iconFailed && (
                  <img
                    src="/src/assets/images/btc_pool_app_icon_1796075475066.jpg"
                    alt="App Icon"
                    referrerPolicy="no-referrer"
                    className="h-7 w-7 rounded-lg border border-[#F0B90B]/40 object-cover"
                  />
                )}
                <h3 className="font-display text-sm font-bold text-[#EAECEF]">
                  {isIOS ? 'Install on iPhone / iPad' : 'Install on Mobile & PC'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="p-1 text-[#848E9C] hover:text-[#EAECEF] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-2.5 text-xs text-[#EAECEF] leading-relaxed">
                <p className="flex items-center gap-2">
                  <Share className="h-4 w-4 text-[#F0B90B] shrink-0" />
                  <span>
                    1. Tap the <strong>Share</strong> icon in your Safari toolbar.
                  </span>
                </p>
                <p>
                  2. Scroll down and tap <strong>Add to Home Screen</strong>.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 text-xs text-[#EAECEF] leading-relaxed">
                <p>
                  • <strong>On PC (Chrome / Edge):</strong> Click the{' '}
                  <strong className="text-[#F0B90B]">Install App</strong> icon in the
                  browser address bar or open Browser Menu →{' '}
                  <strong>Cast, save, and share → Install Bitcoin Mining Pool</strong>.
                </p>
                <p>
                  • <strong>On Android (Chrome):</strong> Tap the <strong>⋮</strong> menu
                  and select <strong>Install App / Add to Home screen</strong>.
                </p>
                <p className="text-[11px] text-[#848E9C]">
                  Direct 1-click browser install prompts trigger automatically when opened
                  on your live Hostinger domain outside an embedded frame.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setGuideOpen(false)}
              className="bn-3d-btn w-full rounded-xl bg-[#F0B90B] py-2.5 text-xs font-bold text-[#0B0E11] cursor-pointer"
            >
              Got It
            </button>
          </motion.div>
        </div>
      )}
    </>
  );
};
