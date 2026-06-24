import { useAuth } from '../context/AuthContext';
import NotificationCloche from './NotificationCloche';
import { LogOut } from 'lucide-react';

export default function Navbar() {
  const { utilisateur, deconnexion } = useAuth();

  const initiales = utilisateur?.nom
    ? utilisateur.nom.split(' ').map((p) => p[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const roleLabel = {
    admin: 'Administrateur',
    surveillant_general: 'Surveillant general',
    employe: 'Employe',
  }[utilisateur?.role] ?? utilisateur?.role ?? '';

  return (
    <header className="h-14 bg-white border-b border-slate-100 px-6 flex items-center justify-between z-40 sticky top-0">
      {/* Gauche vide — le logo est dans la Sidebar */}
      <div />

      {/* Droite : cloche + profil + deconnexion */}
      <div className="flex items-center gap-3">

        {/* Cloche */}
        <NotificationCloche />

        <div className="w-px h-5 bg-slate-200" />

        {/* Avatar + nom + role */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xs font-bold shadow-sm select-none flex-shrink-0">
            {initiales}
          </div>
          <div className="hidden sm:block leading-tight">
            <p className="text-sm font-semibold text-slate-800 truncate max-w-[140px]">
              {utilisateur?.nom ?? 'Utilisateur'}
            </p>
            <p className="text-[11px] text-slate-400 capitalize">{roleLabel}</p>
          </div>
        </div>

        <div className="w-px h-5 bg-slate-200" />

        {/* Deconnexion */}
        <button
          onClick={deconnexion}
          title="Se deconnecter"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-red-500 border border-red-100 hover:bg-red-50 hover:border-red-200 transition-all duration-150"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline font-medium">Deconnexion</span>
        </button>
      </div>
    </header>
  );
}