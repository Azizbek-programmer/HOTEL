import { useState, useEffect } from 'react';

export const ToastContainer = () => {
  const [toasts, setToasts] = useState<{id: number, message: string, type: 'success' | 'error' | 'info'}[]>([]);

  useEffect(() => {
    const handleAdd = (e: any) => {
      const { message, type } = e.detail;
      const id = Date.now();
      setToasts(prev => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, 5000);
    };

    window.addEventListener('showToast', handleAdd);
    return () => window.removeEventListener('showToast', handleAdd);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[99999] flex flex-col gap-2">
      {toasts.map(t => (
        <div key={t.id} className={`px-6 py-4 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] border flex items-center gap-3 animate-slideInRight backdrop-blur-md ${
          t.type === 'error' ? 'bg-[#2a0808]/90 border-rose-500/50 text-rose-100' :
          t.type === 'success' ? 'bg-[#011a14]/90 border-emerald-500/50 text-emerald-100' :
          'bg-[#0f172a]/90 border-[#E2B13C]/50 text-[#E2B13C]'
        }`}>
           {t.type === 'error' && <svg className="w-5 h-5 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>}
           {t.type === 'success' && <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>}
           {t.type === 'info' && <svg className="w-5 h-5 text-[#E2B13C]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>}
           <span className="font-bold text-sm">{t.message}</span>
        </div>
      ))}
    </div>
  );
};

export const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
  window.dispatchEvent(new CustomEvent('showToast', { detail: { message, type } }));
};
