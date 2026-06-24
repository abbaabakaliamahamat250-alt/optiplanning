import { useEffect, useState, useMemo, useCallback } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getServices, createService, updateService, deleteService, getEquipes, getUtilisateurs } from '../api/services';
import {
  Building2, Plus, Pencil, Trash2, Search, X,
  Loader, AlertCircle, Layers,
} from 'lucide-react';

// ─── Modal Formulaire (création / édition) ────────────────────────
function ModalService({ service, onFermer, onEnregistrer, saving }) {
  const isEdit = !!service;
  const [libelle, setLibelle] = useState(service?.libelle || '');
  const [effectif, setEffectif] = useState(service?.nombre_personnel ?? 0);
  const [erreur, setErreur] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!libelle.trim()) {
      setErreur('Le nom du service est requis');
      return;
    }
    setErreur('');
    onEnregistrer({ libelle: libelle.trim(), nombre_personnel: Number(effectif) || 0 });
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-5 py-4 flex items-center justify-between">
          <p className="text-white font-bold">{isEdit ? 'Modifier le service' : 'Nouveau service'}</p>
          <button onClick={onFermer} className="p-1.5 rounded-lg hover:bg-white/20 text-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Nom du service
            </label>
            <input
              autoFocus
              type="text"
              value={libelle}
              onChange={e => setLibelle(e.target.value)}
              placeholder="Ex : Cardiologie"
              className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Effectif cible
            </label>
            <input
              type="number"
              min="0"
              value={effectif}
              onChange={e => setEffectif(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <p className="text-xs text-slate-400 mt-1">Nombre de postes prévus pour ce service</p>
          </div>

          {erreur && (
            <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
              {erreur}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onFermer}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition disabled:opacity-60 flex items-center gap-2"
            >
              {saving && <Loader className="w-3.5 h-3.5 animate-spin" />}
              {isEdit ? 'Enregistrer' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Modal Confirmation suppression ────────────────────────────────
function ModalSuppression({ service, onFermer, onConfirmer, saving }) {
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
            <Trash2 className="w-4 h-4 text-red-600" />
          </div>
          <div>
            <p className="font-bold text-slate-800">Supprimer ce service ?</p>
            <p className="text-xs text-slate-500">{service.libelle}</p>
          </div>
        </div>
        <p className="text-sm text-slate-500 mb-4">
          Cette action est irréversible. Le service sera définitivement supprimé.
        </p>
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={onFermer}
            className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
          >
            Annuler
          </button>
          <button
            onClick={onConfirmer}
            disabled={saving}
            className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition disabled:opacity-60 flex items-center gap-2"
          >
            {saving && <Loader className="w-3.5 h-3.5 animate-spin" />}
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Carte service ──────────────────────────────────────────────────
function CarteService({ service, nbEquipes, nbEmployes, peutModifier, onEdit, onDelete }) {
  const pct = service.nombre_personnel > 0
    ? Math.min(100, Math.round((nbEmployes / service.nombre_personnel) * 100))
    : 0;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col gap-3 group">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center flex-shrink-0">
            <Building2 className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="font-bold text-slate-800">{service.libelle}</p>
            <p className="text-xs text-slate-400">{nbEquipes} équipe{nbEquipes !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {peutModifier && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit(service)}
              className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600"
              title="Modifier"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDelete(service)}
              className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600"
              title="Supprimer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
          <span>Effectif</span>
          <span className="font-semibold text-slate-700">{nbEmployes} / {service.nombre_personnel}</span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-blue-500 transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}

// ─── Page principale ──────────────────────────────────────────────
export default function Services() {
  const { isAdmin } = useAuth();
  const peutModifier = isAdmin();

  const [services, setServices] = useState([]);
  const [equipes, setEquipes] = useState([]);
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recherche, setRecherche] = useState('');

  const [modal, setModal] = useState(null);   // { mode: 'create' | 'edit', service? }
  const [aSuppr, setASuppr] = useState(null); // service à supprimer
  const [saving, setSaving] = useState(false);

  const chargerDonnees = useCallback(async () => {
    setLoading(true);
    try {
      const [resSvc, resEq, resUsers] = await Promise.all([
        getServices(),
        getEquipes(),
        getUtilisateurs(),
      ]);
      setServices(resSvc.data?.data || resSvc.data || []);
      setEquipes(resEq.data?.data || resEq.data || []);
      setUtilisateurs(resUsers.data?.data || resUsers.data || []);
    } catch {
      toast.error('Erreur lors du chargement des services');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { chargerDonnees(); }, [chargerDonnees]);

  // Nombre d'équipes / employés actifs par service
  const statsParService = useMemo(() => {
    const map = {};
    services.forEach(s => { map[s.id] = { nbEquipes: 0, nbEmployes: 0 }; });
    equipes.forEach(eq => {
      if (map[eq.service_id]) map[eq.service_id].nbEquipes += 1;
    });
    utilisateurs.forEach(u => {
      if (u.statut === 'actif' && map[u.service_id]) map[u.service_id].nbEmployes += 1;
    });
    return map;
  }, [services, equipes, utilisateurs]);

  const servicesFiltres = useMemo(() => {
    const q = recherche.toLowerCase();
    if (!q) return services;
    return services.filter(s => s.libelle?.toLowerCase().includes(q));
  }, [services, recherche]);

  const stats = useMemo(() => ({
    totalServices: services.length,
    totalEffectifCible: services.reduce((acc, s) => acc + (s.nombre_personnel || 0), 0),
    totalEmployes: utilisateurs.filter(u => u.statut === 'actif').length,
    totalEquipes: equipes.length,
  }), [services, utilisateurs, equipes]);

  // ─── Actions ───────────────────────────────────────────────────
  const handleCreer = () => setModal({ mode: 'create' });
  const handleEditer = (service) => setModal({ mode: 'edit', service });

  const handleEnregistrer = async (data) => {
    setSaving(true);
    try {
      if (modal.mode === 'edit') {
        await updateService(modal.service.id, data);
        toast.success('Service mis à jour');
      } else {
        await createService(data);
        toast.success('Service créé');
      }
      setModal(null);
      await chargerDonnees();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  const handleSupprimer = async () => {
    if (!aSuppr) return;
    setSaving(true);
    try {
      await deleteService(aSuppr.id);
      toast.success('Service supprimé');
      setASuppr(null);
      await chargerDonnees();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de la suppression');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-6">
      <div className="max-w-[1600px] mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 shadow-lg">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Services hospitaliers</h2>
              <p className="text-sm text-slate-500">
                {peutModifier ? 'Gestion complète — Admin' : 'Consultation'}
              </p>
            </div>
          </div>

          {peutModifier && (
            <button
              onClick={handleCreer}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition"
            >
              <Plus className="w-4 h-4" /> Nouveau service
            </button>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Services</p>
            <p className="text-2xl font-black text-slate-800">{stats.totalServices}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Équipes</p>
            <p className="text-2xl font-black text-slate-800">{stats.totalEquipes}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Employés actifs</p>
            <p className="text-2xl font-black text-slate-800">{stats.totalEmployes}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Effectif cible total</p>
            <p className="text-2xl font-black text-slate-800">{stats.totalEffectifCible}</p>
          </div>
        </div>

        {/* Recherche */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-3 mb-6 flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher un service…"
              value={recherche}
              onChange={e => setRecherche(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <span className="text-xs text-slate-400 flex-shrink-0">
            {servicesFiltres.length} service{servicesFiltres.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Liste */}
        {loading ? (
          <div className="flex items-center justify-center py-24 text-slate-400">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent mr-3" />
            Chargement…
          </div>
        ) : servicesFiltres.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Layers className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p className="font-medium">Aucun service trouvé</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {servicesFiltres.map(service => (
              <CarteService
                key={service.id}
                service={service}
                nbEquipes={statsParService[service.id]?.nbEquipes || 0}
                nbEmployes={statsParService[service.id]?.nbEmployes || 0}
                peutModifier={peutModifier}
                onEdit={handleEditer}
                onDelete={setASuppr}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      {modal && (
        <ModalService
          service={modal.mode === 'edit' ? modal.service : null}
          onFermer={() => setModal(null)}
          onEnregistrer={handleEnregistrer}
          saving={saving}
        />
      )}
      {aSuppr && (
        <ModalSuppression
          service={aSuppr}
          onFermer={() => setASuppr(null)}
          onConfirmer={handleSupprimer}
          saving={saving}
        />
      )}
    </div>
  );
}