import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import {
  getUtilisateurs, createUtilisateur, updateUtilisateur,
  deleteUtilisateur, activerUtilisateur, desactiverUtilisateur,
  getEquipes, getServices
} from '../api/services';
import { Plus, X, Search, Edit2, Trash2, Users, Building2, UserCheck, UserX } from 'lucide-react';

const roleMeta = {
  admin:               { label: 'Admin',              bg: 'bg-amber-50',  color: 'text-amber-700',  icon: '👑' },
  surveillant_general: { label: 'Surveillant général', bg: 'bg-purple-50', color: 'text-purple-700', icon: '📋' },
  employe:             { label: 'Employé',             bg: 'bg-green-50',  color: 'text-green-700',  icon: '👤' },
};

function Avatar({ nom }) {
  const initiales = nom?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() || '?';
  const colors = ['from-blue-500 to-blue-600','from-purple-500 to-purple-600','from-cyan-500 to-cyan-600','from-green-500 to-green-600','from-amber-500 to-amber-600'];
  const idx = nom?.charCodeAt(0) % colors.length || 0;
  return (
    <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${colors[idx]} flex items-center justify-center flex-shrink-0`}>
      <span className="text-xs font-bold text-white">{initiales}</span>
    </div>
  );
}

export default function Employes() {
  const { isAdmin } = useAuth();
  const [employes,  setEmployes]  = useState([]);
  const [equipes,   setEquipes]   = useState([]);
  const [services,  setServices]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [showForm,  setShowForm]  = useState(false);
  const [editId,    setEditId]    = useState(null);
  const [recherche, setRecherche] = useState('');
  const [form, setForm] = useState({
    nom: '', email: '', motDePasse: '', role: 'employe', equipe_id: '', service_id: '',
  });

  const charger = async () => {
    try {
      setLoading(true);
      const [u, e, s] = await Promise.all([getUtilisateurs(), getEquipes(), getServices()]);

      // ✅ Correction : on accepte les deux structures possibles
      setEmployes(Array.isArray(u.data) ? u.data : u.data?.data || []);
      setEquipes(Array.isArray(e.data)  ? e.data  : e.data?.data  || []);
      setServices(Array.isArray(s.data) ? s.data  : s.data?.data  || []);
    } catch (err) {
      console.error('Erreur chargement:', err);
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { charger(); }, []);

  const resetForm = () => {
    setForm({ nom:'', email:'', motDePasse:'', role:'employe', equipe_id:'', service_id:'' });
    setEditId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) { await updateUtilisateur(editId, form); toast.success('Employé modifié'); }
      else        { await createUtilisateur(form);         toast.success('Employé créé');    }
      resetForm(); charger();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  const handleEdit = (emp) => {
    setForm({
      nom:        emp.nom,
      email:      emp.email,
      motDePasse: '',
      role:       emp.role,
      equipe_id:  emp.equipe_id  || '',
      service_id: emp.service_id || '',
    });
    setEditId(emp.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cet employé ?')) return;
    try { await deleteUtilisateur(id); toast.success('Employé supprimé'); charger(); }
    catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  // ─── Activer ──────────────────────────────────────────────────────────────────
  const handleActivate = async (id) => {
    try { await activerUtilisateur(id); toast.success('Employé activé'); charger(); }
    catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  // ─── Désactiver ───────────────────────────────────────────────────────────────
  const handleDeactivate = async (id) => {
    if (!confirm('Désactiver cet employé ?')) return;
    try { await desactiverUtilisateur(id); toast.success('Employé désactivé'); charger(); }
    catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  const servicesParDept = services.reduce((acc, s) => {
    const dept = s.departement || 'Autres';
    if (!acc[dept]) acc[dept] = [];
    acc[dept].push(s);
    return acc;
  }, {});

  const employesFiltres = employes.filter(e =>
    e.nom?.toLowerCase().includes(recherche.toLowerCase()) ||
    e.email?.toLowerCase().includes(recherche.toLowerCase())
  );

  const getServiceLibelle = (emp) => {
    if (emp.service?.libelle) return emp.service.libelle;
    if (emp.service_id) {
      const svc = services.find(s => s.id === emp.service_id);
      return svc?.libelle || '—';
    }
    return '—';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Employés</h2>
              <p className="text-sm text-slate-500 mt-1">{employes.length} membre{employes.length !== 1 ? 's' : ''} dans l'équipe</p>
            </div>
          </div>
          {isAdmin() && (
            <button onClick={() => setShowForm(!showForm)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all duration-200 ${
                showForm
                  ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg hover:shadow-xl hover:scale-105'
              }`}>
              {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {showForm ? 'Annuler' : 'Nouvel employé'}
            </button>
          )}
        </div>

        {/* Formulaire */}
        {showForm && (
          <div className="bg-white rounded-xl shadow-md border border-slate-200 p-6 mb-8">
            <h3 className="text-lg font-semibold text-slate-900 mb-6">
              {editId ? '✏️ Modifier un employé' : '➕ Ajouter un nouvel employé'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Nom complet *</label>
                  <input type="text" value={form.nom} onChange={e => setForm({...form, nom: e.target.value})}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                    placeholder="Dr. Jean Dupont" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email *</label>
                  <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                    placeholder="dupont@hopital.com" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Mot de passe {editId && <span className="text-slate-400 font-normal">(laisser vide = inchangé)</span>}
                  </label>
                  <input type="password" value={form.motDePasse} onChange={e => setForm({...form, motDePasse: e.target.value})}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                    placeholder="••••••••" required={!editId} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Rôle *</label>
                  <select value={form.role} onChange={e => setForm({...form, role: e.target.value})}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition">
                    <option value="employe">Employé</option>
                    <option value="surveillant_general">Surveillant général</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Service <span className="text-red-500">*</span>
                  </label>
                  <select value={form.service_id} onChange={e => setForm({...form, service_id: e.target.value})}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" required>
                    <option value="">— Choisir un service —</option>
                    {Object.entries(servicesParDept).map(([dept, svcs]) => (
                      <optgroup key={dept} label={'🏥 ' + dept}>
                        {svcs.map(s => <option key={s.id} value={s.id}>{s.libelle}</option>)}
                      </optgroup>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Équipe</label>
                  <select value={form.equipe_id} onChange={e => setForm({...form, equipe_id: e.target.value})}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition">
                    <option value="">Aucune équipe</option>
                    {equipes.map(eq => <option key={eq.id} value={eq.id}>{eq.nom}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-medium rounded-lg hover:shadow-lg transition-all">
                  {editId ? 'Enregistrer les modifications' : "Créer l'employé"}
                </button>
                <button type="button" onClick={resetForm}
                  className="px-6 py-2.5 bg-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-300 transition">
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Recherche */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input type="text" value={recherche} onChange={e => setRecherche(e.target.value)}
            placeholder="Rechercher par nom ou email..."
            className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition bg-white" />
        </div>

        {/* Liste */}
        {loading ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm">
            <div className="inline-flex items-center gap-2 text-slate-600">
              <div className="animate-spin">⚙️</div><span>Chargement...</span>
            </div>
          </div>
        ) : employesFiltres.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-slate-200">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 font-medium">Aucun employé trouvé</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-md overflow-hidden border border-slate-200">

            {/* En-têtes — 7 colonnes */}
            <div className="grid grid-cols-7 gap-0 px-6 py-4 bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
              {['Employé','Email','Rôle','Service','Équipe','Statut','Actions'].map((h,i) => (
                <p key={i} className="text-xs font-semibold text-slate-600 uppercase tracking-wider">{h}</p>
              ))}
            </div>

            {/* Lignes */}
            {employesFiltres.map((emp, idx) => {
              const serviceLibelle = getServiceLibelle(emp);
              const sansService    = serviceLibelle === '—';
              const estActif       = emp.statut === 'actif';

              return (
                <div key={emp.id}
                  className={`grid grid-cols-7 gap-0 px-6 py-4 items-center border-b border-slate-100 hover:bg-slate-50 transition-colors ${idx===employesFiltres.length-1?'border-b-0':''}`}>

                  {/* Employé */}
                  <div className="flex items-center gap-3">
                    <Avatar nom={emp.nom} />
                    <span className="font-medium text-slate-900">{emp.nom}</span>
                  </div>

                  {/* Email */}
                  <span className="text-slate-600 text-sm">{emp.email}</span>

                  {/* Rôle */}
                  <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full w-fit ${roleMeta[emp.role]?.bg} ${roleMeta[emp.role]?.color}`}>
                    {roleMeta[emp.role]?.icon} {roleMeta[emp.role]?.label || emp.role}
                  </span>

                  {/* Service */}
                  <div className="flex items-center gap-1.5">
                    <Building2 className={`w-3.5 h-3.5 flex-shrink-0 ${sansService?'text-amber-400':'text-slate-400'}`} />
                    <span className={`text-sm ${sansService?'text-amber-600 font-medium':'text-slate-600'}`}>
                      {sansService ? '⚠ Non affecté' : serviceLibelle}
                    </span>
                  </div>

                  {/* Équipe */}
                  <span className="text-slate-600 text-sm">{emp.equipe_nom || emp.equipe?.nom || '—'}</span>

                  {/* Statut */}
                  <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full w-fit ${estActif?'bg-green-50 text-green-700':'bg-red-50 text-red-700'}`}>
                    <span className={`w-2 h-2 rounded-full ${estActif?'bg-green-500':'bg-red-500'}`}></span>
                    {estActif ? 'Actif' : 'Inactif'}
                  </span>

                  {/* ─── Actions ──────────────────────────────────────────── */}
                  {isAdmin() && (
                    <div className="flex gap-1 justify-end">

                      {/* Activer / Désactiver */}
                      {estActif ? (
                        <button onClick={() => handleDeactivate(emp.id)}
                          className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                          title="Désactiver">
                          <UserX className="w-4 h-4" />
                        </button>
                      ) : (
                        <button onClick={() => handleActivate(emp.id)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Activer">
                          <UserCheck className="w-4 h-4" />
                        </button>
                      )}

                      {/* Modifier */}
                      <button onClick={() => handleEdit(emp)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Modifier">
                        <Edit2 className="w-4 h-4" />
                      </button>

                      {/* Supprimer */}
                      <button onClick={() => handleDelete(emp.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Supprimer">
                        <Trash2 className="w-4 h-4" />
                      </button>

                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Résumé */}
        {!loading && employes.length > 0 && (
          <div className="mt-4 flex items-center gap-3 text-sm text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
              {employes.filter(e => e.statut === 'actif').length} actif(s)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-400"></span>
              {employes.filter(e => e.statut !== 'actif').length} inactif(s)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              {employes.filter(e => !e.service_id && !e.service?.id).length} sans service
            </span>
          </div>
        )}

      </div>
    </div>
  );
}