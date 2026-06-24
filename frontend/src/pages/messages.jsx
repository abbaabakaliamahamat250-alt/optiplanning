import { useEffect, useState, useMemo, useCallback } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { envoyerMessage, getMessagesRecus, getMessagesEnvoyes, marquerMessageLu, getUtilisateurs } from '../api/services';
import {
  Mail, Send, Inbox, X, Search, Loader, User as UserIcon, Plus, Clock, ChevronLeft,
} from 'lucide-react';

function getInitiales(nom) {
  if (!nom) return '?';
  return nom.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: '2-digit' })
    + ' ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function Avatar({ nom, size = 'md' }) {
  const dim = size === 'sm' ? 'w-9 h-9 text-xs' : 'w-11 h-11 text-sm';
  return (
    <div className={`${dim} rounded-full flex items-center justify-center font-bold flex-shrink-0 bg-gradient-to-br from-cyan-500 to-blue-600 text-white`}>
      {getInitiales(nom)}
    </div>
  );
}

function ModalNouveauMessage({ collegues, onFermer, onEnvoyer, envoi, estAdminOuSurveillant }) {
  const [destinataire, setDestinataire] = useState(null);
  const [recherche, setRecherche] = useState('');
  const [objet, setObjet] = useState('');
  const [contenu, setContenu] = useState('');
  const [erreur, setErreur] = useState('');

  const filtres = useMemo(() => {
    const q = recherche.toLowerCase();
    if (!q) return collegues;
    return collegues.filter(u =>
      u.nom?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q) ||
      u.service_nom?.toLowerCase().includes(q)
    );
  }, [recherche, collegues]);

  const handleEnvoyer = () => {
    if (!destinataire) { setErreur('Choisis un destinataire'); return; }
    if (!contenu.trim()) { setErreur('Le message ne peut pas être vide'); return; }
    setErreur('');
    onEnvoyer({ destinataire_id: destinataire.id, objet: objet.trim() || null, contenu: contenu.trim() });
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[85vh]">
        <div className="bg-gradient-to-r from-cyan-600 to-blue-600 px-5 py-4 flex items-center justify-between flex-shrink-0">
          <p className="text-white font-bold">Nouveau message</p>
          <button onClick={onFermer} className="p-1.5 rounded-lg hover:bg-white/20 text-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        {!destinataire ? (
          <>
            <div className="px-4 pt-4 pb-2 flex-shrink-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  autoFocus
                  type="text"
                  placeholder={estAdminOuSurveillant ? "Rechercher par nom, rôle ou service…" : "Rechercher un collègue…"}
                  value={recherche}
                  onChange={e => setRecherche(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none"
                />
              </div>
            </div>
            <div className="overflow-y-auto px-4 pb-4 space-y-1.5 mt-2 flex-1">
              {filtres.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <UserIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="text-sm">Aucun utilisateur trouvé</p>
                </div>
              ) : (
                filtres.map(u => (
                  <button
                    key={u.id}
                    onClick={() => setDestinataire(u)}
                    className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-slate-50 transition text-left border border-transparent hover:border-slate-200"
                  >
                    <Avatar nom={u.nom} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{u.nom}</p>
                      <p className="text-xs text-slate-500 capitalize">
                        {u.role?.replace('_', ' ')}
                        {estAdminOuSurveillant && u.service_nom ? ` · ${u.service_nom}` : ''}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </>
        ) : (
          <div className="p-5 space-y-4 overflow-y-auto flex-1">
            <button
              onClick={() => setDestinataire(null)}
              className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-700"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Changer de destinataire
            </button>

            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
              <Avatar nom={destinataire.nom} size="sm" />
              <div>
                <p className="text-sm font-semibold text-slate-800">{destinataire.nom}</p>
                <p className="text-xs text-slate-500 capitalize">
                  {destinataire.role?.replace('_', ' ')}
                  {estAdminOuSurveillant && destinataire.service_nom ? ` · ${destinataire.service_nom}` : ''}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Objet (optionnel)
              </label>
              <input
                type="text"
                value={objet}
                onChange={e => setObjet(e.target.value)}
                placeholder="Ex : Échange de garde ce week-end"
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Message
              </label>
              <textarea
                rows={5}
                value={contenu}
                onChange={e => setContenu(e.target.value)}
                placeholder="Écris ton message…"
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none resize-none"
              />
            </div>

            {erreur && (
              <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {erreur}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={onFermer}
                className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
              >
                Annuler
              </button>
              <button
                onClick={handleEnvoyer}
                disabled={envoi}
                className="px-4 py-2 text-sm font-semibold text-white bg-cyan-600 hover:bg-cyan-700 rounded-xl transition disabled:opacity-60 flex items-center gap-2"
              >
                {envoi ? <Loader className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                Envoyer
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CarteMessage({ message, type, ouvert, onToggle }) {
  const correspondant = type === 'recus' ? message.expediteur : message.destinataire;
  const nonLu = type === 'recus' && !message.lu;

  return (
    <button
      onClick={onToggle}
      className={`w-full text-left rounded-xl border transition ${nonLu ? 'border-cyan-200 bg-cyan-50/50' : 'border-slate-200 bg-white'}`}
    >
      <div className="flex items-start gap-3 px-4 py-3">
        <Avatar nom={correspondant?.nom} size="sm" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className={`text-sm truncate ${nonLu ? 'font-bold text-slate-800' : 'font-semibold text-slate-700'}`}>
              {correspondant?.nom || 'Utilisateur supprimé'}
            </p>
            <span className="text-xs text-slate-400 flex items-center gap-1 flex-shrink-0">
              <Clock className="w-3 h-3" /> {formatDate(message.date)}
            </span>
          </div>
          {message.objet && (
            <p className={`text-sm truncate mt-0.5 ${nonLu ? 'font-semibold text-slate-700' : 'text-slate-600'}`}>
              {message.objet}
            </p>
          )}
          <p className={`text-xs text-slate-400 mt-0.5 ${ouvert ? 'whitespace-pre-wrap text-slate-600' : 'truncate'}`}>
            {message.contenu}
          </p>
        </div>
        {nonLu && <span className="w-2 h-2 rounded-full bg-cyan-500 flex-shrink-0 mt-1.5" />}
      </div>
    </button>
  );
}

const TYPES = [
  { id: 'recus',   label: 'Reçus',   icon: Inbox },
  { id: 'envoyes', label: 'Envoyés', icon: Send  },
];

export default function Messages() {
  const { utilisateur } = useAuth();

  const [tab, setTab] = useState('recus');
  const [recus, setRecus] = useState([]);
  const [envoyes, setEnvoyes] = useState([]);
  const [collegues, setCollegues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ouvert, setOuvert] = useState(null);
  const [modalOuvert, setModalOuvert] = useState(false);
  const [envoi, setEnvoi] = useState(false);

  // ✅ true si admin ou surveillant_general
  const estAdminOuSurveillant = ['admin', 'surveillant_general'].includes(utilisateur?.role);

  const chargerDonnees = useCallback(async () => {
    setLoading(true);
    try {
      const [resRecus, resEnvoyes, resUsers] = await Promise.all([
        getMessagesRecus(),
        getMessagesEnvoyes(),
        getUtilisateurs(),
      ]);
      setRecus(resRecus.data?.data || []);
      setEnvoyes(resEnvoyes.data?.data || []);

      const tous = resUsers.data?.data || resUsers.data || [];

      if (estAdminOuSurveillant) {
        // ✅ Admin / surveillant → tout le monde sauf soi-même
        setCollegues(tous.filter(u => u.id !== utilisateur?.id && u.statut === 'actif'));
      } else {
        // ✅ Employé → uniquement les actifs du même service
        const moi = tous.find(u => u.id === utilisateur?.id);
        const monServiceId = moi?.service_id;
        setCollegues(
          tous.filter(u =>
            u.id !== utilisateur?.id &&
            u.statut === 'actif' &&
            u.service_id != null &&
            u.service_id === monServiceId
          )
        );
      }
    } catch {
      toast.error('Erreur lors du chargement des messages');
    } finally {
      setLoading(false);
    }
  }, [utilisateur, estAdminOuSurveillant]);

  useEffect(() => { chargerDonnees(); }, [chargerDonnees]);

  const handleToggle = async (message) => {
    const id = `${tab}-${message.id}`;
    setOuvert(prev => prev === id ? null : id);
    if (tab === 'recus' && !message.lu) {
      try {
        await marquerMessageLu(message.id);
        setRecus(prev => prev.map(m => m.id === message.id ? { ...m, lu: true } : m));
      } catch { /* pas bloquant */ }
    }
  };

  const handleEnvoyer = async (payload) => {
    setEnvoi(true);
    try {
      await envoyerMessage(payload);
      toast.success('Message envoyé');
      setModalOuvert(false);
      await chargerDonnees();
      setTab('envoyes');
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de l'envoi");
    } finally {
      setEnvoi(false);
    }
  };

  const liste = tab === 'recus' ? recus : envoyes;
  const nbNonLus = recus.filter(m => !m.lu).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-6">
      <div className="max-w-3xl mx-auto">

        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-600 to-blue-600 shadow-lg">
              <Mail className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Messagerie</h2>
              <p className="text-sm text-slate-500">
                {estAdminOuSurveillant
                  ? 'Échange avec tous les utilisateurs'
                  : 'Échange avec les membres de ton service'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setModalOuvert(true)}
            className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition"
          >
            <Plus className="w-4 h-4" /> Nouveau message
          </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-1.5 mb-4 flex gap-1.5">
          {TYPES.map(t => {
            const Icon = t.icon;
            const actif = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => { setTab(t.id); setOuvert(null); }}
                className={`flex-1 flex items-center justify-center gap-2 text-sm font-semibold py-2.5 rounded-lg transition ${
                  actif ? 'bg-cyan-50 text-cyan-700' : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" /> {t.label}
                {t.id === 'recus' && nbNonLus > 0 && (
                  <span className="bg-cyan-600 text-white text-xs font-bold rounded-full px-1.5 py-0.5 min-w-[1.25rem] text-center">
                    {nbNonLus}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24 text-slate-400">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-cyan-500 border-t-transparent mr-3" />
            Chargement…
          </div>
        ) : liste.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            {tab === 'recus'
              ? <Inbox className="w-12 h-12 mx-auto mb-3 opacity-40" />
              : <Send className="w-12 h-12 mx-auto mb-3 opacity-40" />}
            <p className="font-medium">
              {tab === 'recus' ? 'Aucun message reçu' : 'Aucun message envoyé'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {liste.map(m => (
              <CarteMessage
                key={m.id}
                message={m}
                type={tab}
                ouvert={ouvert === `${tab}-${m.id}`}
                onToggle={() => handleToggle(m)}
              />
            ))}
          </div>
        )}
      </div>

      {modalOuvert && (
        <ModalNouveauMessage
          collegues={collegues}
          onFermer={() => setModalOuvert(false)}
          onEnvoyer={handleEnvoyer}
          envoi={envoi}
          estAdminOuSurveillant={estAdminOuSurveillant}
        />
      )}
    </div>
  );
}