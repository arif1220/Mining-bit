import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { usePool } from '../context/PoolContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = usePool();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 right-4 z-50 flex max-w-sm flex-col gap-2.5 pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto flex items-start gap-3 rounded-xl border border-[#2B3139] bg-[#1E2329] px-4 py-3 text-sm text-[#EAECEF] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.85)]"
          >
            {t.tone === 'success' && (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0ECB81]" />
            )}
            {t.tone === 'error' && (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F6465D]" />
            )}
            {t.tone === 'info' && (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F0B90B]" />
            )}
            <span className="flex-1 leading-snug">{t.text}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(t.id)}
              className="text-[#848E9C] hover:text-[#EAECEF] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
