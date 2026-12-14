import { useDashboard } from '@/context/DashboardContext';

export function Toast() {
  const { toast } = useDashboard();

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-navy text-white border border-gold rounded-full px-4 py-2 text-[13.5px] font-medium shadow-lg pointer-events-none max-w-[92vw] text-center"
    >
      {toast.message}
    </div>
  );
}
