import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Settings, Save, Plus, Trash2, Calendar, ArrowUpDown } from 'lucide-react';

const EQUIPES = ['A', 'B', 'C'];

const CYCLES_DEFAUT = [
  { matin:'A', soir:'B', repos:'C' },
  { matin:'A', soir:'B', repos:'C' },
  { matin:'C', soir:'A', repos:'B' },
  { matin:'C', soir:'A', repos:'B' },
  { matin:'B', soir:'C', repos:'A' },
  { matin:'B', soir:'C', repos:'A' },
];

const EQ_COLORS = {
  A: 'bg-cyan-500 text-white',
  B: 'bg-violet-500 text-white',
  C: 'bg-emerald-500 text-white',
};

export default function RotationConfig() {
  const [cycles,      setCycles]      = useState(CYCLES_DEFAUT);
  const [dateDebut,   setDateDebut]   = useState('');
  const [historique,  setHistorique]  = useState([]);
  const [saving,      setSaving]      = useState(false);

  useEffect(() => {
    chargerHistorique();
  }, []);

  const chargerHistorique = async () => {
    try {
      const res = await api.get('/rotation-config');
      setHistorique(res.data?.data || []);
    } catch {
      toast.error('Erreur chargement historique');
    }
  };

  const handleChangerEquipe = (ligneIdx, shift, valeur) => {
    setCycles(prev => prev.map((c, i) =>
      i === ligneIdx ? { ...c, [shift]: valeur } : c
    ));
  };

  const handleSauvegarder = async () => {
    if (!dateDebut) return toast.error('Choisissez une date de début');
    setSaving(true);
    try {
      await api.post('/rotation-config', { cycles, date_debut: dateDebut });
      toast.success('Configuration sauvegardée !');
      setDateDebut('');
      chargerHistorique();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleSupprimer = async (id) => {
    if (!window.confirm('Supprimer cette configuration ?')) return;
    try {
      await api.delete(`/rotation-config/${id}`);
      toast.success('Configuration supprimée');
      chargerHistorique();
    } catch {
      toast.error('Erreur suppression');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-6">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-gradient-to-br from-violet-500 to-violet-600 shadow-lg">
            <Settings className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Configuration de la rotation</h2>
            <p className="text-sm text-slate-500">Définissez l'ordre des équipes sur le cycle de 6 jours</p>
          </div>
        </div>

        {/* Éditeur */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-5">
          <p className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-violet-500" />
            Définir le cycle (6 jours — 2 jours par configuration)
          </p>

          <div className="space-y-3">
            {cycles.map((ligne, idx) => (
              <div key={idx} className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3 border border-slate-200">
                <span className="text-xs font-bold text-slate-400 w-14 flex-shrink-0">Jour {idx + 1}</span>
                {['matin', 'soir', 'repos'].map(shift => (
                  <div key={shift} className="flex-1">
                    <p className="text-xs text-slate-400 mb-1 capitalize">{shift}</p>
                    <div className="flex gap-1">
                      {EQUIPES.map(eq => (
                        <button key={eq} onClick={() => handleChangerEquipe(idx, shift, eq)}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-black transition border-2 ${
                            ligne[shift] === eq
                              ? EQ_COLORS[eq] + ' border-transparent'
                              : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'
                          }`}>
                          {eq}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Date de début */}
          <div className="mt-5 flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Date d'entrée en vigueur
              </label>
              <input type="date" value={dateDebut} onChange={e => setDateDebut(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-violet-500 outline-none" />
            </div>
            <button onClick={handleSauvegarder} disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 bg-violet-500 hover:bg-violet-600 text-white rounded-lg text-sm font-semibold transition disabled:opacity-60 flex-shrink-0">
              <Save className="w-4 h-4" />
              {saving ? 'Sauvegarde...' : 'Sauvegarder'}
            </button>
          </div>
        </div>

        {/* Historique */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <p className="text-sm font-bold text-slate-700 mb-4">Historique des configurations</p>
          {historique.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">Aucune configuration enregistrée</p>
          ) : (
            <div className="space-y-3">
              {historique.map(config => (
                <div key={config.id} className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3 border border-slate-200">
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-700">
                      À partir du {new Date(config.date_debut).toLocaleDateString('fr-FR', { day:'numeric', month:'long', year:'numeric' })}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Créé par {config.createur?.nom || 'Inconnu'}
                    </p>
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {config.cycles.slice(0,2).map((c, i) => (
                        <div key={i} className="flex gap-1">
                          {['matin','soir','repos'].map(s => (
                            <span key={s} className={`text-xs px-2 py-0.5 rounded-full font-bold ${EQ_COLORS[c[s]]}`}>{c[s]}</span>
                          ))}
                        </div>
                      ))}
                      <span className="text-xs text-slate-400 self-center">...</span>
                    </div>
                  </div>
                  <button onClick={() => handleSupprimer(config.id)}
                    className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}