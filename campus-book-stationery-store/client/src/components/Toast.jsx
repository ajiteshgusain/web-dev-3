import { useAuth } from '../hooks/useAuth';

export default function Toast() {
  const { toast, clearToast } = useAuth();

  if (!toast) return null;

  const colors = {
    success: 'bg-emerald-600 text-white',
    error: 'bg-red-600 text-white',
    info: 'bg-slate-800 text-white',
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm">
      <div
        className={`flex items-center gap-3 rounded-lg px-4 py-3 shadow-lg ${
          colors[toast.type] || colors.info
        }`}
      >
        <span className="text-sm font-medium">{toast.message}</span>
        <button
          onClick={clearToast}
          className="text-lg leading-none text-white/80 hover:text-white"
          aria-label="Close notification"
        >
          &times;
        </button>
      </div>
    </div>
  );
}
