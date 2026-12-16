import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  return (
    <div
      className="pointer-events-none fixed bottom-5 right-5 z-50 flex max-w-sm flex-col gap-2.5"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.type === 'error'
              ? AlertTriangle
              : toast.type === 'info'
              ? Info
              : CheckCircle2;
          const accent =
            toast.type === 'error'
              ? 'border-[#926142] text-[#6B412C]'
              : toast.type === 'info'
              ? 'border-[#BE8352] text-[#926142]'
              : 'border-[#879078] text-[#879078]';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.22 }}
              className="pointer-events-auto flex items-start gap-3 rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-4 py-3 shadow-lg shadow-[#41261E]/8"
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${accent}`} />
              <p className="text-sm font-medium text-[#41261E]">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="ml-auto rounded p-0.5 text-[#88766A] transition hover:bg-[#EDE2D6] hover:text-[#41261E]"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
