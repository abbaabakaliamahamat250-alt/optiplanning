import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getServices, getUtilisateurs, getMonPlanning,
  getTousLesPlannings, getNombreNonLues, getNombreNonLus,
} from '../api/services';
import {
  BarChart3, Users, Calendar, Bell, Mail,
  ArrowRight, Sparkles, Shield, ClipboardList,
} from 'lucide-react';

/* ─── Stat Card ─────────────────────────────────────────────────── */
const StatCard = ({ label, value, icon: Icon, gradient, badge, onClick }) => (
  <div
    onClick={onClick}
    className={`relative overflow-hidden rounded-2xl p-5 text-white shadow-md ${gradient} ${onClick ? 'cursor-pointer hover:scale-[1.02] transition-transform duration-150' : ''}`}
  >
    <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/10 rounded-full" />
    <div className="absolute -right-2 -bottom-6 w-16 h-16 bg-white/10 rounded-full" />
    <div className="relative z-10 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div className="bg-white/20 backdrop-blur-sm p-2.5 rounded-xl">
          <Icon className="w-5 h-5 text-white" />
        </div>
        {badge !== undefined && (
          <span className="bg-white/25 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
            {badge}
          </span>
        )}
      </div>
      <div>
        <p className="text-white/70 text-xs font-semibold uppercase tracking-widest mb-0.5">{label}</p>
        <p className="text-3xl font-bold tracking-tight">{value ?? 0}</p>
      </div>
    </div>
  </div>
);

/* ─── Quick Action ───────────────────────────────────────────────── */
const QuickAction = ({ label, href, icon: Icon, color, description, onClick }) => (
  <button
    onClick={onClick}
    className={`group w-full text-left relative overflow-hidden flex items-center justify-between p-4 rounded-xl border ${color} transition-all duration-200 hover:shadow-md hover:-translate-y-0.5`}
  >
    <div className="flex items-center gap-3">
      <div className="p-2 rounded-lg bg-current/10">
        <Icon className="w-4 h-4" />
      </div>
      <div>
        <p className="text-sm font-semibold">{label}</p>
        {description && <p className="text-xs opacity-60">{description}</p>}
      </div>
    </div>
    <ArrowRight className="w-4 h-4 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
  </button>
);

/* ─── Dashboard ──────────────────────────────────────────────────── */
export default function Dashboard() {
  const { utilisateur, isAdmin, isSurveillant } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats]     = useState({ services: 0, employes: 0, gardes: 0 });
  const [badges, setBadges]   = useState({ notifs: 0, messages: 0 });
  const [loading, setLoading] = useState(true);

  const heure        = new Date().getHours();
  const salutation   = heure < 12 ? 'Bonjour' : heure < 18 ? 'Bon apres-midi' : 'Bonsoir';
  const today        = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const todayCapital = today.charAt(0).toUpperCase() + today.slice(1);
  const prenom       = utilisateur?.nom?.split(' ')[0] ?? '';

  const roleLabel = {
    admin: 'Administrateur',
    surveillant_general: 'Surveillant general',
    employe: 'Employe',
  }[utilisateur?.role] ?? utilisateur?.role ?? '';

  useEffect(() => {
    (async () => {
      try {
        const [notifs, msgs] = await Promise.all([getNombreNonLues(), getNombreNonLus()]);
        setBadges({
          notifs:   notifs.data?.non_lues  ?? notifs.data?.nombreNonLues ?? 0,
          messages: msgs.data?.non_lus     ?? msgs.data?.nombreNonLus   ?? 0,
        });
        if (isAdmin()) {
          const [s, u, p] = await Promise.all([getServices(), getUtilisateurs(), getTousLesPlannings()]);
          setStats({
            services: s.data?.total ?? s.data?.data?.length ?? 0,
            employes: u.data?.total ?? u.data?.data?.length ?? 0,
            gardes:   p.data?.total ?? p.data?.data?.length ?? 0,
          });
        } else if (isSurveillant()) {
          const [s, p] = await Promise.all([getServices(), getTousLesPlannings()]);
          setStats({ services: s.data?.total ?? s.data?.data?.length ?? 0, employes: 0, gardes: p.data?.total ?? p.data?.data?.length ?? 0 });
        } else {
          const p = await getMonPlanning();
          setStats({ services: 0, employes: 0, gardes: p.data?.total ?? p.data?.data?.length ?? 0 });
        }
      } catch (err) {
        console.error('Erreur dashboard :', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const cards = [
    { label: 'Services actifs',   value: stats.services,  icon: BarChart3, gradient: 'bg-gradient-to-br from-blue-500 to-blue-700',    visible: isAdmin() || isSurveillant(), onClick: () => navigate('/services') },
    { label: 'Employes',          value: stats.employes,  icon: Users,     gradient: 'bg-gradient-to-br from-violet-500 to-violet-700', visible: isAdmin(),                    onClick: () => navigate('/employes') },
    { label: 'Gardes planifiees', value: stats.gardes,    icon: Calendar,  gradient: 'bg-gradient-to-br from-cyan-500 to-cyan-700',     visible: true,                         onClick: () => navigate('/planning') },
    { label: 'Notifications',     value: badges.notifs,   icon: Bell,      gradient: 'bg-gradient-to-br from-amber-400 to-orange-500',  visible: true, badge: badges.notifs > 0 ? 'Non lues' : undefined },
    { label: 'Messages non lus',  value: badges.messages, icon: Mail,      gradient: 'bg-gradient-to-br from-rose-500 to-pink-600',     visible: true, badge: badges.messages > 0 ? 'Nouveau' : undefined, onClick: () => navigate('/messages') },
  ].filter((c) => c.visible);

  const quickActions = [
    { label: 'Mon planning',      description: 'Voir mes gardes a venir',  href: '/planning', icon: Calendar,      color: 'border-blue-100 text-blue-700 hover:border-blue-300 hover:bg-blue-50' },
    { label: 'Mes demandes',      description: 'Soumettre ou suivre',       href: '/demandes', icon: ClipboardList, color: 'border-violet-100 text-violet-700 hover:border-violet-300 hover:bg-violet-50' },
    { label: 'Messagerie',        description: `${badges.messages} message${badges.messages !== 1 ? 's' : ''} non lu${badges.messages !== 1 ? 's' : ''}`, href: '/messages', icon: Mail, color: 'border-rose-100 text-rose-700 hover:border-rose-300 hover:bg-rose-50' },
    ...(isAdmin() || isSurveillant() ? [{ label: 'Equipes & services', description: 'Gerer les affectations', href: '/equipes', icon: Shield, color: 'border-cyan-100 text-cyan-700 hover:border-cyan-300 hover:bg-cyan-50' }] : []),
  ];

  if (loading) return (
    <div className="flex items-center justify-center h-full py-24">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
        <span className="text-slate-500 font-medium text-sm">Chargement...</span>
      </div>
    </div>
  );

  return (
    <div className="bg-slate-50 p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Banniere bonjour */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 shadow-xl p-7">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -top-8 -right-8 w-48 h-48 bg-white/5 rounded-full" />
            <div className="absolute bottom-0 right-1/3 w-32 h-32 bg-white/5 rounded-full -mb-12" />
            <div className="absolute top-1/2 right-16 w-20 h-20 bg-white/5 rounded-full" />
          </div>
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-blue-200 text-xs font-semibold uppercase tracking-widest mb-1">{todayCapital}</p>
              <h1 className="text-3xl font-bold text-white flex items-center gap-2 flex-wrap">
                {salutation},{' '}
                <span className="text-blue-200">{prenom}</span>
                <Sparkles className="w-6 h-6 text-blue-300" />
              </h1>
              <p className="text-blue-300 text-sm mt-1">{roleLabel} · OptiPlanning</p>
            </div>
            {badges.notifs > 0 && (
              <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 text-white text-sm border border-white/15">
                <span className="font-semibold text-blue-200">{badges.notifs}</span> notification{badges.notifs > 1 ? 's' : ''} en attente
              </div>
            )}
          </div>
        </div>

        {/* Cartes stats — cliquables */}
        <div>
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Vue d'ensemble</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {cards.map((c) => <StatCard key={c.label} {...c} />)}
          </div>
        </div>

        {/* Acces rapide */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Acces rapide</h2>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((a) => (
              <QuickAction key={a.href} {...a} onClick={() => navigate(a.href)} />
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}