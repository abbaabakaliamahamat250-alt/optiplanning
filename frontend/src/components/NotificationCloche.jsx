import { useState, useEffect, useRef } from 'react';
import { Bell, CheckCheck, Loader2, InboxIcon } from 'lucide-react';
import { getMesNotifications, getNombreNonLues, marquerNotificationLue } from '../api/services';

export default function NotificationCloche() {
  const [ouvert, setOuvert]         = useState(false);
  const [notifications, setNotifs]  = useState([]);
  const [nonLues, setNonLues]       = useState(0);
  const [chargement, setChargement] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOuvert(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    chargerBadge();
    const interval = setInterval(chargerBadge, 30_000);
    return () => clearInterval(interval);
  }, []);

  const chargerBadge = async () => {
    try {
      const res = await getNombreNonLues();
      setNonLues(res.data?.non_lues ?? res.data?.nombreNonLues ?? 0);
    } catch { /* silencieux */ }
  };

  const ouvrir = async () => {
    const prochainEtat = !ouvert;
    setOuvert(prochainEtat);
    if (prochainEtat) {
      setChargement(true);
      try {
        const res = await getMesNotifications();
        setNotifs(res.data?.data ?? []);
      } catch { setNotifs([]); }
      finally { setChargement(false); }
    }
  };

  const marquerLu = async (id) => {
    try {
      await marquerNotificationLue(id);
      setNotifs((prev) => prev.map((n) => n.id === id ? { ...n, lu: true } : n));
      setNonLues((c) => Math.max(0, c - 1));
    } catch { /* silencieux */ }
  };

  const marquerToutesLues = async () => {
    const ids = notifications.filter((n) => !n.lu).map((n) => n.id);
    await Promise.all(ids.map((id) => marquerNotificationLue(id)));
    setNotifs((prev) => prev.map((n) => ({ ...n, lu: true })));
    setNonLues(0);
  };

  const tempsRelatif = (date) => {
    const diff = Date.now() - new Date(date).getTime();
    const m = Math.floor(diff / 60_000);
    if (m < 1)  return "A l'instant";
    if (m < 60) return `Il y a ${m} min`;
    const h = Math.floor(m / 60);
    if (h < 24) return `Il y a ${h}h`;
    return `Il y a ${Math.floor(h / 24)}j`;
  };

  return (
    <>
      {/* Keyframes injectés une seule fois */}
      <style>{`
        @keyframes ring {
          0%   { transform: rotate(0deg); }
          10%  { transform: rotate(18deg); }
          20%  { transform: rotate(-16deg); }
          30%  { transform: rotate(14deg); }
          40%  { transform: rotate(-10deg); }
          50%  { transform: rotate(6deg); }
          60%  { transform: rotate(-4deg); }
          70%  { transform: rotate(2deg); }
          80%  { transform: rotate(0deg); }
          100% { transform: rotate(0deg); }
        }
        @keyframes ping-slow {
          0%   { transform: scale(1); opacity: 0.6; }
          70%  { transform: scale(2.2); opacity: 0; }
          100% { transform: scale(2.2); opacity: 0; }
        }
        .bell-ring { animation: ring 1.4s ease-in-out infinite; transform-origin: top center; }
        .ping-slow { animation: ping-slow 2s ease-out infinite; }
      `}</style>

      <div className="relative" ref={ref}>
        {/* Bouton cloche */}
        <button
          onClick={ouvrir}
          className={`relative p-2.5 rounded-xl transition-all duration-150 ${
            nonLues > 0
              ? 'text-amber-500 bg-amber-50 hover:bg-amber-100 shadow-sm'
              : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50'
          }`}
          aria-label="Notifications"
        >
          {/* Halo pulsant quand non-lues */}
          {nonLues > 0 && (
            <span className="ping-slow absolute inset-0 rounded-xl bg-amber-400 opacity-30" />
          )}

          <Bell className={`w-5 h-5 relative z-10 ${nonLues > 0 ? 'bell-ring' : ''}`} />

          {/* Badge */}
          {nonLues > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[20px] h-5 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold px-1.5 ring-2 ring-white shadow-md z-20">
              {nonLues > 99 ? '99+' : nonLues}
            </span>
          )}
        </button>

        {/* Dropdown */}
        {ouvert && (
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden">
            {/* En-tete */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-blue-600" />
                <span className="font-semibold text-slate-800 text-sm">Notifications</span>
                {nonLues > 0 && (
                  <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                    {nonLues} nouvelle{nonLues > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              {nonLues > 0 && (
                <button
                  onClick={marquerToutesLues}
                  className="flex items-center gap-1 text-xs text-slate-400 hover:text-blue-600 transition-colors"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Tout lire
                </button>
              )}
            </div>

            {/* Corps */}
            <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
              {chargement ? (
                <div className="flex items-center justify-center py-10 gap-2 text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Chargement...</span>
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-slate-400 gap-2">
                  <InboxIcon className="w-8 h-8 opacity-40" />
                  <span className="text-sm">Aucune notification</span>
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`flex gap-3 px-4 py-3 transition-colors ${
                      n.lu ? 'bg-white' : 'bg-blue-50/60 hover:bg-blue-50'
                    }`}
                  >
                    <div className="flex-shrink-0 mt-1.5">
                      <div className={`w-2 h-2 rounded-full ${n.lu ? 'bg-slate-200' : 'bg-blue-500'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm leading-snug ${n.lu ? 'text-slate-500' : 'text-slate-800 font-medium'}`}>
                        {n.contenu}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">{tempsRelatif(n.createdAt)}</p>
                    </div>
                    {!n.lu && (
                      <button
                        onClick={() => marquerLu(n.id)}
                        className="flex-shrink-0 mt-1 text-blue-400 hover:text-blue-600 transition-colors"
                        title="Marquer comme lu"
                      >
                        <CheckCheck className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}