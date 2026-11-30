import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Box, Gift } from 'lucide-react';
import { usePool } from '../context/PoolContext';
import { Bitcoin3DScene } from './Bitcoin3DScene';

export const BitcoinBanner: React.FC = () => {
  const { state, activeUser, signOutUser, setActiveTab } = usePool();
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide((s) => (s + 1) % 2);
    }, 9000);
    return () => clearInterval(timer);
  }, []);

  const handleClaimBonus = () => {
    if (activeUser) {
      signOutUser();
      setActiveTab('account');
    } else {
      setActiveTab('account');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="bn-3d-gold-card relative h-48 sm:h-52 overflow-hidden rounded-xl"
    >
      {/* Subtle Binance Grid Glow Behind 3D Canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 75% 45%, rgba(240, 185, 11, 0.22), transparent 55%), radial-gradient(circle at 18% 85%, rgba(14, 203, 129, 0.1), transparent 50%)',
        }}
      />

      {/* Interactive Real-Time Three.js 3D Bitcoin Mining Core */}
      <Bitcoin3DScene
        compactRight={slide === 0}
        className="absolute inset-0 z-10 h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* Slide 0 Overlay Content (Solid/Translucent dark scrim, NO backdrop-filter over WebGL) */}
      {slide === 0 ? (
        <motion.div
          key="slide-promo"
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.28 }}
          className="pointer-events-none relative z-20 flex h-full max-w-[66%] sm:max-w-[62%] flex-col justify-center px-4 pb-6 sm:px-5"
        >
          <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#F0B90B]">
            <Gift className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {state.settings.signUpBonusEnabled
                ? `Welcome Bonus · ${state.settings.signUpBonusBtc} BTC${
                    state.settings.signUpBonusUsdt > 0
                      ? ` + $${state.settings.signUpBonusUsdt}`
                      : ''
                  }`
                : 'USA Mining Pool'}
            </span>
          </div>

          <h2 className="mt-1 font-display text-base sm:text-2xl font-bold leading-tight text-[#EAECEF]">
            {state.settings.promoBannerTitle}
          </h2>

          <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#848E9C]">
            {state.settings.promoBannerSubtitle}
          </p>

          <div className="pointer-events-auto mt-2.5">
            <button
              type="button"
              onClick={handleClaimBonus}
              className="bn-3d-btn inline-flex items-center gap-1.5 rounded-lg bg-[#F0B90B] px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-bold text-[#0B0E11] hover:bg-[#FCD535] cursor-pointer"
            >
              <span>
                {state.settings.signUpBonusEnabled
                  ? `Sign Up & Claim ${state.settings.signUpBonusBtc} BTC`
                  : 'Create USA Account'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="slide-3d"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="pointer-events-none relative z-20 flex h-full flex-col justify-between p-4 pb-7"
        >
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#F0B90B]">
            <Box className="h-3.5 w-3.5" />
            <span>Interactive 3D SHA-256 Vault</span>
          </div>
          <p className="text-center text-[10px] sm:text-[11px] text-[#848E9C]">
            Tap or hover to spin the 3D Bitcoin Mining Core
          </p>
        </motion.div>
      )}

      {/* Slide Switch Dots */}
      <div className="pointer-events-auto absolute bottom-2 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5">
        {[0, 1].map((idx) => (
          <button
            key={idx}
            type="button"
            aria-label={`Banner slide ${idx + 1}`}
            onClick={() => setSlide(idx)}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              slide === idx ? 'w-6 bg-[#F0B90B]' : 'w-2 bg-[#2B3139] hover:bg-[#848E9C]'
            }`}
          />
        ))}
      </div>
    </motion.div>
  );
};
