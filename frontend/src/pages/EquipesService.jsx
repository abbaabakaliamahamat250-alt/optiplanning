import { useEffect, useState, useMemo, useCallback } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getServices, getEquipes, getUtilisateurs } from '../api/services';
import api from '../api/axios';
import {
  Users, UserPlus, UserMinus, Search,
  ChevronDown, ChevronUp, Shield, Building2,
  Sun, Moon, BedDouble, X, AlertCircle, Loader,
} from 'lucide-react';

// ─── Constantes ────────────────────────────────────────────────────
const EQ_META = {
  'Équipe A': { label:'Équipe A', bg:'bg-cyan-500',    light:'bg-cyan-50',    border:'border-cyan-200',    text:'text-cyan-700',    ring:'ring-cyan-400',    icon:Sun       },
  'Équipe B': { label:'Équipe B', bg:'bg-violet-500',  light:'bg-violet-50',  border:'border-violet-200',  text:'text-violet-700',  ring:'ring-violet-400',  icon:Moon      },
  'Équipe C': { label:'Équipe C', bg:'bg-emerald-500', light:'bg-emerald-50', border:'border-emerald-200', text:'text-emerald-700', ring:'ring-emerald-400', icon:BedDouble },
};

function getEqMeta(nomEquipe) {
  if (EQ_META[nomEquipe]) return EQ_META[nomEquipe];
  if (nomEquipe?.includes('A')) return EQ_META['Équipe A'];
  if (nomEquipe?.includes('B')) return EQ_META['Équipe B'];
  return EQ_META['Équipe C'];
}

const DEPT_COLORS = [
  { header:'from-blue-600 to-blue-700',      light:'bg-blue-50',    border:'border-blue-200'    },
  { header:'from-purple-600 to-purple-700',  light:'bg-purple-50',  border:'border-purple-200'  },
  { header:'from-emerald-600 to-emerald-700',light:'bg-emerald-50', border:'border-emerald-200' },
  { header:'from-amber-600 to-amber-700',    light:'bg-amber-50',   border:'border-amber-200'   },
  { header:'from-indigo-600 to-indigo-700',  light:'bg-indigo-50',  border:'border-indigo-200'  },
  { header:'from-cyan-600 to-cyan-700',      light:'bg-cyan-50',    border:'border-cyan-200'    },
];

const MAX_PAR_EQUIPE = 3;

function getInitiales(nom) {
  if (!nom) return '?';
  return nom.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
}

// ─── Avatar ───────────────────────────────────────────────────────
function Avatar({ nom, size = 'md', eqMeta }) {
  const dim = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';
  return (
    <div className={`${dim} rounded-full flex items-center justify-center font-bold flex-shrink-0 ${eqMeta ? eqMeta.bg + ' text-white ring-2 ring-offset-1 ' + eqMeta.ring : 'bg-slate-200 text-slate-600'}`}>
      {getInitiales(nom)}
    </div>
  );
}

// ─── Carte membre ─────────────────────────────────────────────────
function CarteMembre({ utilisateur, eqMeta, onRetirer, peutModifier }) {
  return (
    <div className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${eqMeta.light} border ${eqMeta.border} group`}>
      <Avatar nom={utilisateur.nom} eqMeta={eqMeta} size="sm" />
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-bold truncate ${eqMeta.text}`}>{utilisateur.nom}</p>
        <p className="text-xs text-slate-500 truncate capitalize">{utilisateur.role?.replace('_', ' ')}</p>
      </div>
      {peutModifier && (
        <button
          onClick={onRetirer}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-red-100 text-slate-400 hover:text-red-600 flex-shrink-0"
          title="Retirer de l'équipe"
        >
          <UserMinus className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

// ─── Slot vide ────────────────────────────────────────────────────
function SlotVide({ eqMeta, onAjouter, peutModifier }) {
  if (!peutModifier) {
    return (
      <div className="flex items-center gap-3 rounded-xl px-3 py-2.5 border border-dashed border-slate-200 bg-slate-50">
        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
          <Users className="w-3.5 h-3.5 text-slate-300" />
        </div>
        <p className="text-xs text-slate-400 italic">Poste vacant</p>
      </div>
    );
  }
  return (
    <button
      onClick={onAjouter}
      className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 border border-dashed ${eqMeta.border} transition-colors group hover:${eqMeta.light}`}
    >
      <div className={`w-8 h-8 rounded-full ${eqMeta.light} border ${eqMeta.border} flex items-center justify-center flex-shrink-0`}>
        <UserPlus className={`w-3.5 h-3.5 ${eqMeta.text}`} />
      </div>
      <p className={`text-xs font-semibold ${eqMeta.text}`}>Ajouter un membre</p>
    </button>
  );
}

// ─── Modal sélection utilisateur ──────────────────────────────────
function ModalSelection({ equipe, utilisateursDispo, loading, onChoisir, onFermer }) {
  const [recherche, setRecherche] = useState('');
  const eqMeta = getEqMeta(equipe.nom);

  const filtres = useMemo(() => {
    const q = recherche.toLowerCase();
    if (!q) return utilisateursDispo;
    return utilisateursDispo.filter(u =>
      u.nom?.toLowerCase().includes(q) || u.role?.toLowerCase().includes(q)
    );
  }, [recherche, utilisateursDispo]);

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className={`${eqMeta.bg} px-5 py-4 flex items-center justify-between`}>
          <div>
            <p className="text-white font-bold">Ajouter un membre</p>
            <p className="text-white/70 text-xs mt-0.5">{equipe.nom} — {equipe.service_nom}</p>
          </div>
          <button onClick={onFermer} className="p-1.5 rounded-lg hover:bg-white/20 text-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 pt-4 pb-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              autoFocus
              type="text"
              placeholder="Rechercher par nom ou rôle…"
              value={recherche}
              onChange={e => setRecherche(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none"
            />
          </div>
        </div>

        <div className="overflow-y-auto max-h-80 px-4 pb-4 space-y-1.5 mt-2">
          {loading ? (
            <div className="flex items-center justify-center py-8 text-slate-400">
              <Loader className="w-5 h-5 animate-spin mr-2" /> Chargement…
            </div>
          ) : filtres.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">Aucun employé disponible</p>
              <p className="text-xs mt-1 text-slate-300">Tous les employés sont déjà affectés à une équipe</p>
            </div>
          ) : (
            filtres.map(u => (
              <button
                key={u.id}
                onClick={() => onChoisir(u)}
                className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-slate-50 transition text-left border border-transparent hover:border-slate-200"
              >
                <Avatar nom={u.nom} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 truncate">{u.nom}</p>
                  <p className="text-xs text-slate-500 capitalize">{u.role?.replace('_', ' ')}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Carte équipe ─────────────────────────────────────────────────
function CarteEquipe({ equipe, membres, onAjouter, onRetirer, peutModifier }) {
  const eqMeta  = getEqMeta(equipe.nom);
  const Icon    = eqMeta.icon;
  const complet = membres.length >= MAX_PAR_EQUIPE;
  const slots   = Array.from({ length: MAX_PAR_EQUIPE });

  return (
    <div className={`rounded-xl border ${eqMeta.border} overflow-hidden`}>
      <div className={`${eqMeta.light} px-4 py-3 flex items-center gap-3 border-b ${eqMeta.border}`}>
        <div className={`w-8 h-8 rounded-full ${eqMeta.bg} flex items-center justify-center flex-shrink-0`}>
          <Icon className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1">
          <p className={`text-sm font-bold ${eqMeta.text}`}>{equipe.nom}</p>
          <p className="text-xs text-slate-500">{membres.length}/{MAX_PAR_EQUIPE} membres</p>
        </div>
        {complet && (
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${eqMeta.bg} text-white`}>
            Complet
          </span>
        )}
      </div>

      <div className="p-3 space-y-2 bg-white">
        {slots.map((_, i) => {
          const u = membres[i];
          if (u) {
            return (
              <CarteMembre
                key={u.id}
                utilisateur={u}
                eqMeta={eqMeta}
                onRetirer={() => onRetirer(equipe.id, u.id, u.nom)}
                peutModifier={peutModifier}
              />
            );
          }
          return (
            <SlotVide
              key={'slot-' + i}
              eqMeta={eqMeta}
              peutModifier={peutModifier && !complet}
              onAjouter={() => onAjouter(equipe)}
            />
          );
        })}
      </div>
    </div>
  );
}

// ─── Carte service ────────────────────────────────────────────────
function CarteService({ service, equipes, membresParEquipe, colorIdx, onAjouter, onRetirer, peutModifier, defaultOpen }) {
  const [ouvert, setOuvert] = useState(defaultOpen ?? true);
  const c = DEPT_COLORS[colorIdx % DEPT_COLORS.length];

  const totalMembres = equipes.reduce((acc, eq) => acc + (membresParEquipe[eq.id]?.length || 0), 0);
  const totalMax     = equipes.length * MAX_PAR_EQUIPE;
  const pct          = totalMax > 0 ? Math.round((totalMembres / totalMax) * 100) : 0;
  const equipesVacantes = equipes.filter(eq => (membresParEquipe[eq.id]?.length || 0) < MAX_PAR_EQUIPE);

  return (
    <div className={`bg-white rounded-2xl border ${c.border} shadow-sm overflow-hidden`}>
      <button
        onClick={() => setOuvert(o => !o)}
        className={`w-full bg-gradient-to-r ${c.header} px-5 py-4 flex items-center justify-between text-left`}
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-white/20">
            <Building2 className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-base">{service.libelle}</p>
            {service.departement && <p className="text-white/70 text-xs mt-0.5">{service.departement}</p>}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-24 h-1.5 rounded-full bg-white/30">
              <div className="h-full rounded-full bg-white transition-all" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-white/80 text-xs font-semibold">{totalMembres}/{totalMax}</span>
          </div>
          {ouvert ? <ChevronUp className="w-4 h-4 text-white/80" /> : <ChevronDown className="w-4 h-4 text-white/80" />}
        </div>
      </button>

      {ouvert && (
        <div className="p-5">
          {equipes.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-4">Aucune équipe configurée pour ce service</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {equipes.map(eq => (
                <CarteEquipe
                  key={eq.id}
                  equipe={eq}
                  membres={membresParEquipe[eq.id] || []}
                  onAjouter={onAjouter}
                  onRetirer={onRetirer}
                  peutModifier={peutModifier}
                />
              ))}
            </div>
          )}

          {equipesVacantes.length > 0 && peutModifier && totalMax > 0 && (
            <div className="mt-4 flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 text-xs text-amber-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-amber-500 mt-0.5" />
              <span>
                {equipesVacantes.map(eq => {
                  const nb = MAX_PAR_EQUIPE - (membresParEquipe[eq.id]?.length || 0);
                  return `${eq.nom} (${nb} poste${nb > 1 ? 's' : ''} vacant${nb > 1 ? 's' : ''})`;
                }).join(' · ')}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Page principale ──────────────────────────────────────────────
export default function EquipesService() {
  const { isAdmin, isSurveillant } = useAuth();
  const peutModifier = isAdmin();
  const peutVoir     = isAdmin() || isSurveillant();

  const [services,     setServices]     = useState([]);
  const [equipes,      setEquipes]      = useState([]);
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [loadingModal, setLoadingModal] = useState(false);
  const [modal,        setModal]        = useState(null);
  const [rechercheSvc, setRechercheSvc] = useState('');

  const chargerDonnees = useCallback(async () => {
    setLoading(true);
    try {
      const [resSvc, resEq, resUsers] = await Promise.all([
        getServices(),
        getEquipes(),
        getUtilisateurs(),
      ]);
      setServices(resSvc.data?.data || resSvc.data || []);
      setEquipes(resEq.data?.data   || resEq.data   || []);
      setUtilisateurs(resUsers.data?.data || resUsers.data || []);
    } catch {
      toast.error('Erreur chargement des données');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { chargerDonnees(); }, [chargerDonnees]);

  // Membres indexés par equipe_id
  const membresParEquipe = useMemo(() => {
    const map = {};
    utilisateurs.forEach(u => {
      if (u.equipe_id) {
        if (!map[u.equipe_id]) map[u.equipe_id] = [];
        map[u.equipe_id].push(u);
      }
    });
    return map;
  }, [utilisateurs]);

  // Équipes indexées par service_id
  const equipeParService = useMemo(() => {
    const map = {};
    equipes.forEach(eq => {
      if (!map[eq.service_id]) map[eq.service_id] = [];
      map[eq.service_id].push(eq);
    });
    return map;
  }, [equipes]);

  // Employés actifs sans équipe = disponibles pour assignation
  const utilisateursDispo = useMemo(() =>
    utilisateurs.filter(u => !u.equipe_id && u.role === 'employe' && u.statut === 'actif'),
  [utilisateurs]);

  const handleAjouter = async (utilisateur) => {
    if (!modal) return;
    setLoadingModal(true);
    try {
      await api.post(`/equipes/${modal.id}/membres`, { utilisateur_id: utilisateur.id });
      toast.success(`${utilisateur.nom} ajouté à ${modal.nom}`);
      setModal(null);
      await chargerDonnees();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de l'ajout");
    } finally {
      setLoadingModal(false);
    }
  };

  const handleRetirer = async (equipeId, userId, nomUser) => {
    try {
      await api.delete(`/equipes/${equipeId}/membres/${userId}`);
      toast(`${nomUser} retiré de l'équipe`, { icon: '🔄' });
      await chargerDonnees();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors du retrait');
    }
  };

  const stats = useMemo(() => ({
    totalAffectes: utilisateurs.filter(u => u.equipe_id).length,
    totalPostes:   equipes.length * MAX_PAR_EQUIPE,
    dispo:         utilisateursDispo.length,
  }), [utilisateurs, equipes, utilisateursDispo]);

  const servicesFiltres = useMemo(() => {
    const q = rechercheSvc.toLowerCase();
    if (!q) return services;
    return services.filter(s =>
      s.libelle?.toLowerCase().includes(q) || s.departement?.toLowerCase().includes(q)
    );
  }, [services, rechercheSvc]);

  if (!peutVoir) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-6">
        <div className="text-center text-slate-400">
          <Shield className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="font-medium">Accès réservé aux administrateurs et surveillants</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-6">
      <div className="max-w-[1600px] mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-violet-500 to-violet-600 shadow-lg">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Équipes par service</h2>
              <p className="text-sm text-slate-500">
                {peutModifier ? 'Gestion complète — Admin' : 'Consultation — Surveillant général'}
              </p>
            </div>
          </div>
          {peutModifier && (
            <span className="flex items-center gap-1.5 text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-full font-semibold">
              <Shield className="w-3.5 h-3.5" /> Mode édition actif
            </span>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Services</p>
            <p className="text-2xl font-black text-slate-800">{services.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Affectés</p>
            <p className="text-2xl font-black text-slate-800">
              {stats.totalAffectes}
              <span className="text-sm font-normal text-slate-400 ml-1">/ {stats.totalPostes}</span>
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Sans équipe</p>
            <p className="text-2xl font-black text-amber-500">{stats.dispo}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Équipes</p>
            <p className="text-2xl font-black text-slate-800">{equipes.length}</p>
          </div>
        </div>

        {/* Barre filtre */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-3 mb-6 flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher un service…"
              value={rechercheSvc}
              onChange={e => setRechercheSvc(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
            />
          </div>
          <span className="text-xs text-slate-400 flex-shrink-0">
            {servicesFiltres.length} service{servicesFiltres.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Contenu */}
        {loading ? (
          <div className="flex items-center justify-center py-24 text-slate-400">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-violet-500 border-t-transparent mr-3" />
            Chargement…
          </div>
        ) : servicesFiltres.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p className="font-medium">Aucun service trouvé</p>
          </div>
        ) : (
          <div className="space-y-5">
            {servicesFiltres.map((svc, idx) => (
              <CarteService
                key={svc.id}
                service={svc}
                equipes={equipeParService[svc.id] || []}
                membresParEquipe={membresParEquipe}
                colorIdx={idx}
                onAjouter={setModal}
                onRetirer={handleRetirer}
                peutModifier={peutModifier}
                defaultOpen={servicesFiltres.length <= 4}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <ModalSelection
          equipe={modal}
          utilisateursDispo={utilisateursDispo}
          loading={loadingModal}
          onChoisir={handleAjouter}
          onFermer={() => setModal(null)}
        />
      )}
    </div>
  );
}