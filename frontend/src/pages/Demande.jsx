import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import {
  getMesDemandes,
  getDemandesEnAttente,
  getToutesDemandes,
  createDemande,
  traiterDemande,
} from '../api/services';
import { Plus, X, Clock, CheckCircle, XCircle, AlertCircle, FileText, Sparkles, User } from 'lucide-react';

const statutMeta = {
  en_attente: { label: 'En attente', color: 'text-amber-700', bg: 'bg-amber-50', icon: Clock,       dot: '#f59e0b' },
  accepte:    { label: 'Accepte',    color: 'text-green-700', bg: 'bg-green-50', icon: CheckCircle, dot: '#22c55e' },
  refuse:     { label: 'Refuse',     color: 'text-red-700',   bg: 'bg-red-50',   icon: XCircle,     dot: '#ef4444' },
  valide:     { label: 'Valide',     color: 'text-blue-700',  bg: 'bg-blue-50',  icon: CheckCircle, dot: '#3b82f6' },
};

function Badge({ statut }) {
  const m = statutMeta[statut] || { label: statut, color: 'text-slate-700', bg: 'bg-slate-50', icon: AlertCircle };
  const Icon = m.icon;
  return (
    <span className={`inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full ${m.bg} ${m.color}`}>
      <Icon className="w-3.5 h-3.5" />
      {m.label}
    </span>
  );
}

function RefusModal({ onConfirm, onCancel }) {
  const [commentaire, setCommentaire] = useState('');
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Motif du refus</h3>
        <textarea
          value={commentaire}
          onChange={e => setCommentaire(e.target.value)}
          className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-400 focus:border-transparent outline-none resize-vertical"
          placeholder="Expliquez la raison du refus..."
          rows="3"
          autoFocus
        />
        <div className="flex gap-3 mt-4">
          <button onClick={() => onConfirm(commentaire)}
            className="flex-1 px-4 py-2.5 bg-red-500 text-white font-medium rounded-lg hover:bg-red-600 transition">
            Confirmer le refus
          </button>
          <button onClick={onCancel}
            className="px-4 py-2.5 bg-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-300 transition">
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}

function CarteDemande({ d, showDemandeur = false }) {
  return (
    <div className="bg-white rounded-lg p-4 hover:shadow-md transition-all border border-slate-200"
      style={{ borderLeft: `4px solid ${statutMeta[d.statut]?.dot || '#e2e8f0'}` }}>
      <div className="flex justify-between items-start gap-4 mb-3">
        <div className="flex-1">
          {showDemandeur && d.demandeur_nom && (
            <div className="flex items-center gap-2 mb-2">
              <User className="w-4 h-4 text-slate-400" />
              <span className="font-semibold text-slate-800">{d.demandeur_nom}</span>
              {d.service && (
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{d.service}</span>
              )}
            </div>
          )}
          <p className="font-semibold text-slate-900 mb-2">{d.contenu}</p>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Clock className="w-4 h-4" />
            <span>{new Date(d.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
          </div>
        </div>
        <Badge statut={d.statut} />
      </div>
      {(d.commentaire || d.traite_par_nom) && (
        <div className="mt-3 bg-slate-50 rounded-lg p-3 border border-slate-200 space-y-1">
          {d.traite_par_nom && (
            <p className="text-xs text-slate-500">Traite par <span className="font-semibold text-slate-700">{d.traite_par_nom}</span></p>
          )}
          {d.commentaire && (
            <>
              <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider mt-1">Reponse</p>
              <p className="text-sm text-slate-700">{d.commentaire}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// Extrait le tableau peu importe la forme de la réponse API
function extraireTableau(res) {
  const d = res?.data;
  if (Array.isArray(d)) return d;
  if (Array.isArray(d?.data)) return d.data;
  if (Array.isArray(d?.demandes)) return d.demandes;
  return [];
}

export default function Demande() {
  const { isAdmin, isSurveillant } = useAuth();
  const peutTraiter  = isAdmin() || isSurveillant();
  const peutDemander = !peutTraiter;

  const [mesDemandes, setMesDemandes] = useState([]);
  const [enAttente,   setEnAttente]   = useState([]);
  const [toutesList,  setToutesList]  = useState([]);
  const [onglet,      setOnglet]      = useState(peutTraiter ? 'toutes' : 'mes-demandes');
  const [loading,     setLoading]     = useState(true);
  const [showForm,    setShowForm]    = useState(false);
  const [form,        setForm]        = useState({ contenu: '', date: '', planning_id: '' });
  const [refusModal,  setRefusModal]  = useState(null);
  const [submitting,  setSubmitting]  = useState(false);

  const charger = async () => {
    try {
      setLoading(true);
      if (peutTraiter) {
        const [r1, r2] = await Promise.all([getToutesDemandes(), getDemandesEnAttente()]);
        setToutesList(extraireTableau(r1));
        setEnAttente(extraireTableau(r2));
      } else {
        const res = await getMesDemandes();
        setMesDemandes(extraireTableau(res));
      }
    } catch (err) {
      console.error('Erreur chargement demandes:', err);
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { charger(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.contenu.trim()) { toast.error('Le motif est obligatoire'); return; }
    if (!form.date)           { toast.error('La date est obligatoire'); return; }
    setSubmitting(true);
    try {
      await createDemande(form);
      toast.success('Demande envoyee !');
      setShowForm(false);
      setForm({ contenu: '', date: '', planning_id: '' });
      charger();
    } catch (err) {
      console.error('Erreur creation demande:', err);
      toast.error(err.response?.data?.message || 'Erreur lors de la soumission');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTraiter = async (id, statut, commentaire = null) => {
    try {
      await traiterDemande(id, { statut, commentaire });
      toast.success(`Demande ${statutMeta[statut]?.label || statut}`);
      setOnglet('toutes');
      charger();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    }
  };

  const confirmerRefus = async (commentaire) => {
    if (refusModal) {
      await handleTraiter(refusModal.id, 'refuse', commentaire || null);
      setRefusModal(null);
    }
  };

  const nbEnAttente = enAttente.length;
  const nbToutes    = toutesList.length;
  const nbMes       = mesDemandes.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      {refusModal && <RefusModal onConfirm={confirmerRefus} onCancel={() => setRefusModal(null)} />}

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 shadow-lg">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Demandes de remplacement</h2>
              <p className="text-sm text-slate-500 mt-1">Gestion des absences et remplacements</p>
            </div>
          </div>
          {peutDemander && (
            <button onClick={() => setShowForm(!showForm)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all duration-200 ${
                showForm
                  ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  : 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg hover:shadow-xl hover:scale-105'
              }`}>
              {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {showForm ? 'Annuler' : 'Nouvelle demande'}
            </button>
          )}
        </div>

        {/* Formulaire */}
        {showForm && peutDemander && (
          <div className="bg-white rounded-xl shadow-md border border-slate-200 p-6 mb-8">
            <div className="flex items-center gap-2 mb-6">
              <FileText className="w-5 h-5 text-purple-600" />
              <h3 className="text-lg font-semibold text-slate-900">Soumettre une demande de remplacement</h3>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Motif / Description *</label>
                <textarea
                  value={form.contenu}
                  onChange={e => setForm({ ...form, contenu: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition resize-vertical"
                  placeholder="Decrivez votre demande en detail..."
                  required
                  rows="4"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Date souhaitee *</label>
                <input
                  type="datetime-local"
                  value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                  required
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={submitting}
                  className="px-6 py-2.5 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-medium rounded-lg hover:shadow-lg transition-all disabled:opacity-60 flex items-center gap-2">
                  {submitting && <Sparkles className="w-4 h-4 animate-spin" />}
                  {submitting ? 'Envoi...' : 'Envoyer la demande'}
                </button>
                <button type="button" onClick={() => setShowForm(false)}
                  className="px-6 py-2.5 bg-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-300 transition">
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Onglets */}
        <div className="flex gap-2 mb-8 bg-white rounded-lg p-1.5 border border-slate-200 w-fit">
          {!peutTraiter && (
            <button onClick={() => setOnglet('mes-demandes')}
              className={`px-6 py-2.5 rounded-lg font-medium transition-all ${
                onglet === 'mes-demandes'
                  ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900'
              }`}>
              Mes demandes
              <span className={`ml-2 px-2.5 py-0.5 rounded-full text-xs font-semibold ${onglet === 'mes-demandes' ? 'bg-purple-700/30' : 'bg-slate-200 text-slate-700'}`}>
                {nbMes}
              </span>
            </button>
          )}
          {peutTraiter && (
            <>
              <button onClick={() => setOnglet('toutes')}
                className={`px-6 py-2.5 rounded-lg font-medium transition-all ${
                  onglet === 'toutes'
                    ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-900'
                }`}>
                Toutes les demandes
                <span className={`ml-2 px-2.5 py-0.5 rounded-full text-xs font-semibold ${onglet === 'toutes' ? 'bg-purple-700/30' : 'bg-slate-200 text-slate-700'}`}>
                  {nbToutes}
                </span>
              </button>
              <button onClick={() => setOnglet('en-attente')}
                className={`px-6 py-2.5 rounded-lg font-medium transition-all ${
                  onglet === 'en-attente'
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-900'
                }`}>
                En attente
                {nbEnAttente > 0 && (
                  <span className={`ml-2 px-2.5 py-0.5 rounded-full text-xs font-semibold ${onglet === 'en-attente' ? 'bg-amber-700/30' : 'bg-amber-100 text-amber-700'}`}>
                    {nbEnAttente}
                  </span>
                )}
              </button>
            </>
          )}
        </div>

        {/* Contenu */}
        {loading ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm">
            <div className="inline-flex items-center justify-center gap-2 text-slate-600">
              <Sparkles className="w-5 h-5 animate-spin" />
              <span>Chargement...</span>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {onglet === 'mes-demandes' && !peutTraiter && (
              nbMes === 0
                ? <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-slate-200">
                    <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500 font-medium">Aucune demande pour l'instant</p>
                  </div>
                : mesDemandes.map(d => <CarteDemande key={d.id} d={d} showDemandeur={false} />)
            )}

            {onglet === 'toutes' && peutTraiter && (
              nbToutes === 0
                ? <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-slate-200">
                    <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500 font-medium">Aucune demande enregistree</p>
                  </div>
                : toutesList.map(d => <CarteDemande key={d.id} d={d} showDemandeur={true} />)
            )}

            {onglet === 'en-attente' && peutTraiter && (
              nbEnAttente === 0
                ? <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-slate-200">
                    <CheckCircle className="w-12 h-12 text-green-300 mx-auto mb-4" />
                    <p className="text-slate-500 font-medium">Aucune demande en attente de traitement</p>
                  </div>
                : enAttente.map(d => (
                    <div key={d.id} className="bg-white border-l-4 border-amber-500 rounded-lg p-4 hover:shadow-md transition-all">
                      <div className="flex justify-between items-start gap-4 mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <User className="w-4 h-4 text-slate-400" />
                            <p className="font-semibold text-slate-900">{d.demandeur_nom}</p>
                            {d.service && (
                              <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{d.service}</span>
                            )}
                          </div>
                          <p className="text-slate-700 mb-2">{d.contenu}</p>
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Clock className="w-4 h-4" />
                            <span>{new Date(d.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                          </div>
                        </div>
                        <Badge statut={d.statut} />
                      </div>
                      <div className="flex gap-2 pt-4 border-t border-slate-200 flex-wrap">
                        <button onClick={() => handleTraiter(d.id, 'accepte')}
                          className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
                          <CheckCircle className="w-4 h-4" /> Accepter
                        </button>
                        <button onClick={() => handleTraiter(d.id, 'valide')}
                          className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                          <CheckCircle className="w-4 h-4" /> Valider
                        </button>
                        <button onClick={() => setRefusModal({ id: d.id })}
                          className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors">
                          <XCircle className="w-4 h-4" /> Refuser
                        </button>
                      </div>
                    </div>
                  ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}