import { Check } from 'lucide-react';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-[#22C55E]/40 bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white shadow-xl md:bottom-6"
    >
      <Check className="h-4 w-4 text-[#22C55E]" />
      <span className="whitespace-nowrap">{message}</span>
    </div>
  );
}
