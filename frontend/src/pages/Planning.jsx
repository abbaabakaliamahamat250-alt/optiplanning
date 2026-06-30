import { useEffect, useState, useMemo, useCallback } from 'react';
import toast from 'react-hot-toast';
import { useRotationConfig } from '../hooks/useRotationConfig';
import { useAuth } from '../context/AuthContext';
import { getServices, getUtilisateurs } from '../api/services';
import api from '../api/axios';
import {
  Calendar, ChevronLeft, ChevronRight,
  Sun, Moon, BedDouble, Info, Settings,
  Filter, LayoutGrid, List, CalendarDays,
  Users, X, UserCheck, Loader, ArrowLeftRight,
} from 'lucide-react';

const MOIS        = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const JOURS_COURT = ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
const REFERENCE   = new Date(2026, 0, 1);

function getRotation(date, cycles) {
  const msParJour = 24 * 60 * 60 * 1000;
  const ref   = new Date(REFERENCE); ref.setHours(0,0,0,0);
  const cible = new Date(date);      cible.setHours(0,0,0,0);
  const diff  = Math.round((cible - ref) / msParJour);
  const pos   = ((diff % 6) + 6) % 6;
  return cycles[pos];
}

const EQ = {
  A: { bg:'bg-cyan-500',    ring:'ring-cyan-400',    light:'bg-cyan-50',    border:'border-cyan-200',    text:'text-cyan-700',    badge:'bg-cyan-500 text-white'    },
  B: { bg:'bg-violet-500',  ring:'ring-violet-400',  light:'bg-violet-50',  border:'border-violet-200',  text:'text-violet-700',  badge:'bg-violet-500 text-white'  },
  C: { bg:'bg-emerald-500', ring:'ring-emerald-400', light:'bg-emerald-50', border:'border-emerald-200', text:'text-emerald-700', badge:'bg-emerald-500 text-white' },
};

const DEPT_COLORS = [
  { header:'from-blue-600 to-blue-700',      light:'bg-blue-50',    border:'border-blue-200'    },
  { header:'from-purple-600 to-purple-700',  light:'bg-purple-50',  border:'border-purple-200'  },
  { header:'from-emerald-600 to-emerald-700',light:'bg-emerald-50', border:'border-emerald-200' },
  { header:'from-amber-600 to-amber-700',    light:'bg-amber-50',   border:'border-amber-200'   },
  { header:'from-indigo-600 to-indigo-700',  light:'bg-indigo-50',  border:'border-indigo-200'  },
  { header:'from-cyan-600 to-cyan-700',      light:'bg-cyan-50',    border:'border-cyan-200'    },
];

function formatDateLocal(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth()+1).padStart(2,'0');
  const j = String(date.getDate()).padStart(2,'0');
  return `${y}-${m}-${j}`;
}

function getDaysInMonth(year, month) {
  const days = [];
  const first = new Date(year, month, 1);
  const last  = new Date(year, month+1, 0);
  let start = first.getDay(); start = start===0?6:start-1;
  for (let i=0;i<start;i++) days.push(null);
  for (let d=1;d<=last.getDate();d++) days.push(new Date(year,month,d));
  return days;
}

function getWeekDays(date) {
  const d = new Date(date); d.setHours(0,0,0,0);
  const dow = d.getDay();
  const monday = new Date(d);
  monday.setDate(d.getDate() - (dow===0?6:dow-1));
  return Array.from({length:7},(_,i)=>{ const x=new Date(monday); x.setDate(monday.getDate()+i); return x; });
}

function getInitiales(nom) {
  if (!nom) return '?';
  return nom.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
}

function ModalMembres({ equipe, service, date, membres, tousEmployes, peutModifier, onFermer, onRemplacer }) {
  const s = EQ[equipe];
  const Icon = equipe === 'A' ? Sun : equipe === 'B' ? Moon : BedDouble;
  const [modeRemplacement, setModeRemplacement] = useState(null);
  const [saving, setSaving] = useState(false);

  const disponibles = useMemo(() =>
    tousEmployes.filter(u => u.id !== modeRemplacement?.membre?.id && u.equipe_id !== null),
  [tousEmployes, modeRemplacement]);

  const handleRemplacer = async (ancienId, nouveauId) => {
    setSaving(true);
    try {
      await onRemplacer(ancienId, nouveauId, equipe, service.id);
      setModeRemplacement(null);
      toast.success('Remplacement effectué');
      onFermer();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors du remplacement');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[85vh]">
        <div className={`${s.bg} px-5 py-4 flex items-center justify-between flex-shrink-0`}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
              <Icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white font-bold">Équipe {equipe} — {service.libelle}</p>
              <p className="text-white/70 text-xs mt-0.5 capitalize">
                {date.toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long' })}
              </p>
            </div>
          </div>
          <button onClick={onFermer} className="p-1.5 rounded-lg hover:bg-white/20 text-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-y-auto flex-1 p-4">
          {!modeRemplacement ? (
            <>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" /> {membres.length} membre{membres.length !== 1 ? 's' : ''}
              </p>
              {membres.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="text-sm">Aucun membre dans cette équipe</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {membres.map(u => (
                    <div key={u.id} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${s.light} border ${s.border}`}>
                      <div className={`w-9 h-9 rounded-full ${s.bg} flex items-center justify-center font-bold text-white text-xs flex-shrink-0`}>
                        {getInitiales(u.nom)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-bold truncate ${s.text}`}>{u.nom}</p>
                        <p className="text-xs text-slate-500 capitalize">{u.role?.replace('_', ' ')}</p>
                      </div>
                      {peutModifier && (
                        <button onClick={() => setModeRemplacement({ membre: u })}
                          className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:border-orange-300 hover:text-orange-600 hover:bg-orange-50 transition flex-shrink-0">
                          <ArrowLeftRight className="w-3 h-3" /> Remplacer
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <button onClick={() => setModeRemplacement(null)}
                className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-700 mb-4">
                <ChevronLeft className="w-3.5 h-3.5" /> Retour
              </button>
              <div className="bg-orange-50 border border-orange-200 rounded-xl px-3 py-2.5 mb-4 flex items-center gap-3">
                <div className={`w-9 h-9 rounded-full ${s.bg} flex items-center justify-center font-bold text-white text-xs flex-shrink-0`}>
                  {getInitiales(modeRemplacement.membre.nom)}
                </div>
                <div>
                  <p className="text-xs text-orange-600 font-semibold">À remplacer</p>
                  <p className="text-sm font-bold text-orange-800">{modeRemplacement.membre.nom}</p>
                </div>
              </div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Choisir le remplaçant</p>
              {disponibles.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="text-sm">Aucun employé disponible dans ce service</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {disponibles.map(u => {
                    const eqU = u.equipe_nom?.includes('A') ? 'A' : u.equipe_nom?.includes('B') ? 'B' : 'C';
                    const sEq = EQ[eqU] || EQ.A;
                    return (
                      <button key={u.id} onClick={() => handleRemplacer(modeRemplacement.membre.id, u.id)}
                        disabled={saving}
                        className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-slate-50 border border-transparent hover:border-slate-200 transition text-left disabled:opacity-60">
                        <div className={`w-9 h-9 rounded-full ${sEq.bg} flex items-center justify-center font-bold text-white text-xs flex-shrink-0`}>
                          {getInitiales(u.nom)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-800 truncate">{u.nom}</p>
                          <p className="text-xs text-slate-500">{u.role?.replace('_', ' ')} · {u.equipe_nom || 'Sans équipe'}</p>
                        </div>
                        {saving
                          ? <Loader className="w-4 h-4 animate-spin text-slate-400 flex-shrink-0" />
                          : <UserCheck className="w-4 h-4 text-slate-300 flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ShiftBlock({ equipe, label, icon: Icon, iconClass, large=false, onClick, clickable=false }) {
  const s = EQ[equipe];
  const cls = clickable ? 'cursor-pointer hover:brightness-95 active:scale-95 transition-all' : '';
  if (large) return (
    <div onClick={onClick} className={`flex items-center gap-3 rounded-xl px-4 py-3 ${s.light} border ${s.border} ${cls}`}>
      <div className={`w-8 h-8 rounded-full ${s.bg} flex items-center justify-center flex-shrink-0`}>
        <Icon className="w-4 h-4 text-white" />
      </div>
      <div>
        <p className={`text-xs font-semibold uppercase tracking-wider ${s.text}`}>{label}</p>
        <p className={`text-lg font-black ${s.text}`}>Équipe {equipe}</p>
      </div>
      {clickable && <Users className={`w-4 h-4 ml-auto ${s.text} opacity-60`} />}
    </div>
  );
  return (
    <div onClick={onClick} className={`flex items-center gap-2 rounded-lg px-3 py-1.5 ${s.light} border ${s.border} ${cls}`}>
      <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${iconClass}`} />
      <span className={`text-xs font-semibold ${s.text}`}>{label}</span>
      <span className={`ml-auto text-xs font-bold px-2 py-0.5 rounded-full ${s.badge}`}>{equipe}</span>
      {clickable && <Users className={`w-3 h-3 ${s.text} opacity-60`} />}
    </div>
  );
}

// ← cycles passé en prop
function CelluleMois({ day, isToday, isWeekend, onClick, isSelected, filtreEquipe, cycles }) {
  const rot = getRotation(day, cycles);
  const shifts = [
    { key:'matin', icon:Sun,       cls:'text-amber-500',  label:'Mat'  },
    { key:'soir',  icon:Moon,      cls:'text-indigo-500', label:'Soir' },
    { key:'repos', icon:BedDouble, cls:'text-slate-400',  label:'Rps'  },
  ].filter(({ key }) => !filtreEquipe || rot[key] === filtreEquipe);

  return (
    <div onClick={onClick} className={[
      'min-h-24 border-b border-r border-slate-100 p-1.5 cursor-pointer transition-all',
      isWeekend  ? 'bg-slate-50/70' : 'bg-white',
      isToday    ? 'ring-2 ring-inset ring-cyan-400 bg-cyan-50/30' : 'hover:bg-slate-50',
      isSelected ? 'ring-2 ring-inset ring-yellow-300 bg-yellow-50' : '',
    ].join(' ')}>
      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold mb-1.5 ${isToday?'bg-cyan-500 text-white':'text-slate-700'}`}>
        {day.getDate()}
      </div>
      <div className="space-y-1">
        {shifts.map(({ key, icon:Icon, cls, label }) => {
          const eq = rot[key]; const s = EQ[eq]; const isRepos = key==='repos';
          return (
            <div key={key} className={`flex items-center gap-1.5 rounded-md px-2 py-1 ${isRepos?'bg-slate-100':s.light}`}>
              <Icon className={`w-3 h-3 flex-shrink-0 ${isRepos?'text-slate-400':cls}`} />
              <span className={`text-xs font-semibold flex-1 ${isRepos?'text-slate-400':s.text}`}>{label}</span>
              <span className={`text-xs font-black px-1.5 py-0.5 rounded-full text-white flex-shrink-0 ${isRepos?'bg-slate-400':s.bg}`}>{eq}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function BandeauMonService({ service }) {
  if (!service) return null;
  return (
    <div className="flex items-center gap-3 bg-cyan-50 border border-cyan-200 rounded-xl px-4 py-3 mb-5">
      <div className="w-8 h-8 rounded-full bg-cyan-500 flex items-center justify-center flex-shrink-0">
        <Calendar className="w-4 h-4 text-white" />
      </div>
      <div>
        <p className="text-xs text-cyan-600 font-semibold uppercase tracking-wider">Mon service</p>
        <p className="text-sm font-bold text-cyan-800">{service.libelle}</p>
        {service.departement && <p className="text-xs text-cyan-600">{service.departement}</p>}
      </div>
      <span className="ml-auto text-xs bg-cyan-500 text-white px-2 py-1 rounded-full font-semibold">Planning personnel</span>
    </div>
  );
}

function LegendEquipes() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 mb-5">
      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
        <Info className="w-3.5 h-3.5" /> Légende des équipes
      </p>
      <div className="flex flex-wrap gap-3">
        {[{eq:'A',label:'Équipe A',color:EQ.A},{eq:'B',label:'Équipe B',color:EQ.B},{eq:'C',label:'Équipe C',color:EQ.C}].map(({ eq, label, color }) => (
          <div key={eq} className={`flex items-center gap-3 rounded-xl px-4 py-2.5 ${color.light} border ${color.border} flex-1 min-w-[140px]`}>
            <div className={`w-9 h-9 rounded-full ${color.bg} flex items-center justify-center font-black text-white text-base flex-shrink-0`}>{eq}</div>
            <div>
              <p className={`text-sm font-bold ${color.text}`}>{label}</p>
              <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                <span className="flex items-center gap-0.5 text-xs text-slate-500"><Sun className="w-3 h-3 text-amber-500" /> Matin</span>
                <span className="text-slate-300">·</span>
                <span className="flex items-center gap-0.5 text-xs text-slate-500"><Moon className="w-3 h-3 text-indigo-500" /> Soir</span>
                <span className="text-slate-300">·</span>
                <span className="flex items-center gap-0.5 text-xs text-slate-500"><BedDouble className="w-3 h-3 text-slate-400" /> Repos</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ← cycles passé en prop
function VueJour({ date, services, filtreEquipe, onOuvrirModal, cycles }) {
  const rot = getRotation(date, cycles);
  const shiftsActifs = [
    { key:'matin', equipe:rot.matin, label:'Matinée 07h30–16h00',     icon:Sun,       iconClass:'text-amber-500'  },
    { key:'soir',  equipe:rot.soir,  label:'Soir / Nuit 16h00–07h30', icon:Moon,      iconClass:'text-indigo-500' },
    { key:'repos', equipe:rot.repos, label:'Repos (48h)',              icon:BedDouble, iconClass:'text-slate-400'  },
  ].filter(({ equipe }) => !filtreEquipe || equipe === filtreEquipe);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <p className="text-lg font-bold text-slate-800 mb-4 capitalize">
          {date.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {shiftsActifs.map(({ key, equipe, label, icon, iconClass }) => (
            <ShiftBlock key={key} equipe={equipe} label={label} icon={icon} iconClass={iconClass} large
              clickable onClick={() => onOuvrirModal(equipe, null, date)} />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {services.map((svc, idx) => {
          const c = DEPT_COLORS[idx % DEPT_COLORS.length];
          return (
            <div key={svc.id} className={`bg-white rounded-xl border ${c.border} shadow-sm overflow-hidden`}>
              <div className={`bg-gradient-to-r ${c.header} px-4 py-3`}>
                <p className="text-white font-bold text-sm">{svc.libelle}</p>
                {svc.departement && <p className="text-white/70 text-xs">{svc.departement}</p>}
              </div>
              <div className="p-4 space-y-2">
                {shiftsActifs.map(({ key, equipe, label, icon, iconClass }) => (
                  <ShiftBlock key={key} equipe={equipe} label={label} icon={icon} iconClass={iconClass}
                    clickable onClick={() => onOuvrirModal(equipe, svc, date)} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ← cycles passé en prop
function VueSemaine({ weekDays, today, services, filtreEquipe, onOuvrirModal, cycles }) {
  const todayStr = formatDateLocal(today);
  const shiftsDefs = [
    { key:'matin', icon:Sun,       label:'Matin', cls:'text-amber-500'  },
    { key:'soir',  icon:Moon,      label:'Soir',  cls:'text-indigo-500' },
    { key:'repos', icon:BedDouble, label:'Repos', cls:'text-slate-400'  },
  ];
  const shiftsVisibles = shiftsDefs.filter(({ key }) => {
    if (!filtreEquipe) return true;
    return weekDays.some(day => getRotation(day, cycles)[key] === filtreEquipe);
  });

  return (
    <div className="w-full space-y-4">
      {services.map((svc, idx) => {
        const c = DEPT_COLORS[idx % DEPT_COLORS.length];
        return (
          <div key={svc.id} className={`bg-white rounded-xl border ${c.border} shadow-sm overflow-hidden w-full`}>
            <div className={`bg-gradient-to-r ${c.header} px-4 py-3`}>
              <p className="text-white font-bold text-sm">{svc.libelle}</p>
              {svc.departement && <p className="text-white/70 text-xs">{svc.departement}</p>}
            </div>
            <div className="overflow-x-auto w-full">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="px-3 py-2 text-left text-slate-500 font-semibold border-b border-slate-100 w-20">Shift</th>
                    {weekDays.map((day,i) => {
                      const isToday = formatDateLocal(day)===todayStr;
                      return (
                        <th key={i} className={`px-2 py-2 text-center font-semibold border-b border-slate-100 ${isToday?'text-cyan-600 bg-cyan-50':'text-slate-500'}`}>
                          {JOURS_COURT[i]}<br/><span className="font-normal">{day.getDate()}</span>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {shiftsVisibles.map(({ key, icon:Icon, label, cls }) => (
                    <tr key={key} className="border-b border-slate-50 last:border-b-0">
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <Icon className={`w-3.5 h-3.5 ${cls}`}/>{label}
                        </div>
                      </td>
                      {weekDays.map((day, i) => {
                        const eq = getRotation(day, cycles)[key];
                        const s  = EQ[eq];
                        const isRepos   = key==='repos';
                        const isToday   = formatDateLocal(day)===todayStr;
                        const highlight = filtreEquipe && filtreEquipe===eq;
                        return (
                          <td key={i} className={`px-2 py-2.5 text-center ${isToday?'bg-cyan-50/30':''}`}>
                            <button onClick={() => onOuvrirModal(eq, svc, day)}
                              className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-black text-white transition hover:scale-110 active:scale-95 ${isRepos?'bg-slate-400':s.bg} ${highlight?'ring-2 ring-offset-1 '+s.ring:''}`}
                              title={`Équipe ${eq} — ${svc.libelle}`}>
                              {eq}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ← cycles passé en prop
function VueMois({ days, today, services, filtreEquipe, onOuvrirModal, cycles }) {
  const [selectedDay, setSelectedDay] = useState(null);
  const todayStr = formatDateLocal(today);

  return (
    <div className="space-y-6">
      {services.map((service, idx) => {
        const c = DEPT_COLORS[idx % DEPT_COLORS.length];
        return (
          <div key={service.id} className={`bg-white rounded-2xl border ${c.border} shadow-sm overflow-hidden`}>
            <div className={`bg-gradient-to-r ${c.header} px-5 py-3 flex items-center justify-between`}>
              <div>
                <h4 className="text-white font-bold">{service.libelle}</h4>
                {service.departement && <p className="text-white/70 text-xs mt-0.5">{service.departement}</p>}
              </div>
              <div className="flex gap-2">
                {['A','B','C'].map(eq=>(
                  <span key={eq} className={`text-xs font-bold px-2 py-1 rounded-full ${EQ[eq].badge}`}>Éq.{eq}</span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50">
              {JOURS_COURT.map(j=>(
                <div key={j} className="py-2 text-center text-xs font-semibold text-slate-500">{j}</div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {days.map((day, idx2) => {
                if (!day) return <div key={'e'+idx2} className="min-h-24 bg-slate-50/40 border-b border-r border-slate-100"/>;
                const key        = formatDateLocal(day);
                const isToday    = key===todayStr;
                const isWeekend  = day.getDay()===0||day.getDay()===6;
                const isSelected = selectedDay && formatDateLocal(selectedDay)===key;
                return (
                  <CelluleMois key={key} day={day} isToday={isToday} isWeekend={isWeekend}
                    isSelected={isSelected} filtreEquipe={filtreEquipe} cycles={cycles}
                    onClick={()=>setSelectedDay(isSelected?null:day)} />
                );
              })}
            </div>
            {selectedDay && (
              <div className={`border-t ${c.border} ${c.light} p-4`}>
                <p className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3 capitalize">
                  {selectedDay.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}
                </p>
                {(()=>{
                  const rot = getRotation(selectedDay, cycles);
                  return (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      {[
                        { key:'matin', equipe:rot.matin, label:'Matinée 07h30–16h00',   icon:Sun,       iconClass:'text-amber-500'  },
                        { key:'soir',  equipe:rot.soir,  label:'Soir/Nuit 16h00–07h30', icon:Moon,      iconClass:'text-indigo-500' },
                        { key:'repos', equipe:rot.repos, label:'Repos (48h)',            icon:BedDouble, iconClass:'text-slate-400'  },
                      ].filter(({ equipe }) => !filtreEquipe || equipe === filtreEquipe)
                       .map(({ key, equipe, label, icon, iconClass }) => (
                        <ShiftBlock key={key} equipe={equipe} label={label} icon={icon} iconClass={iconClass} large
                          clickable onClick={() => onOuvrirModal(equipe, service, selectedDay)} />
                      ))}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function Planning() {
  const { utilisateur, isAdmin, isSurveillant, isEmploye } = useAuth();
  const peutVoirTout = isAdmin() || isSurveillant();
  const peutModifier = isSurveillant() || isAdmin();

  // ← Hook appelé ici, dans le composant principal
  const { cycles } = useRotationConfig();

  const today = new Date();
  const [vue,                setVue]                = useState('semaine');
  const [dateRef,            setDateRef]            = useState(new Date(today));
  const [annee,              setAnnee]              = useState(today.getFullYear());
  const [mois,               setMois]               = useState(today.getMonth());
  const [services,           setServices]           = useState([]);
  const [utilisateurs,       setUtilisateurs]       = useState([]);
  const [loading,            setLoading]            = useState(true);
  const [showInfo,           setShowInfo]           = useState(false);
  const [filtreEquipe,       setFiltreEquipe]       = useState('');
  const [filtreServiceAdmin, setFiltreServiceAdmin] = useState('');
  const [modal,              setModal]              = useState(null);

  const chargerDonnees = useCallback(async () => {
    setLoading(true);
    try {
      const [resSvc, resUsers] = await Promise.all([getServices(), getUtilisateurs()]);
      setServices(resSvc.data.data || resSvc.data || []);
      setUtilisateurs(resUsers.data?.data || resUsers.data || []);
    } catch { toast.error('Erreur chargement des données'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { chargerDonnees(); }, [chargerDonnees]);

  const servicesFiltres = useMemo(() => {
    if (peutVoirTout) {
      if (filtreServiceAdmin) return services.filter(s => String(s.id) === filtreServiceAdmin);
      return services;
    }
    const monServiceId = utilisateur?.service?.id || utilisateur?.service_id;
    if (!monServiceId) return [];
    return services.filter(s => s.id === monServiceId);
  }, [services, peutVoirTout, utilisateur, filtreServiceAdmin]);

  const naviguer = (dir) => {
    if (vue==='jour') { const d = new Date(dateRef); d.setDate(d.getDate()+dir); setDateRef(d); }
    else if (vue==='semaine') { const d = new Date(dateRef); d.setDate(d.getDate()+dir*7); setDateRef(d); }
    else {
      if (dir===-1){ if(mois===0){setMois(11);setAnnee(a=>a-1);}else setMois(m=>m-1); }
      else         { if(mois===11){setMois(0);setAnnee(a=>a+1);}else setMois(m=>m+1); }
    }
  };

  const days     = useMemo(()=>getDaysInMonth(annee,mois),[annee,mois]);
  const weekDays = useMemo(()=>getWeekDays(dateRef),[dateRef]);

  const titreNav = useMemo(()=>{
    if (vue==='jour') return dateRef.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    if (vue==='semaine') {
      const wd = getWeekDays(dateRef);
      return `${wd[0].getDate()} ${MOIS[wd[0].getMonth()].slice(0,3)} — ${wd[6].getDate()} ${MOIS[wd[6].getMonth()].slice(0,3)} ${wd[6].getFullYear()}`;
    }
    return `${MOIS[mois]} ${annee}`;
  },[vue,dateRef,mois,annee]);

  const handleOuvrirModal = useCallback((equipe, service, date) => { setModal({ equipe, service, date }); }, []);

  const membresModal = useMemo(() => {
    if (!modal) return [];
    const serviceId = modal.service?.id;
    return utilisateurs.filter(u => {
      if (u.role !== 'employe' || u.statut !== 'actif') return false;
      if (serviceId && u.service_id !== serviceId) return false;
      return u.equipe_nom?.includes(modal.equipe) || (u.equipe_nom === `Équipe ${modal.equipe}`);
    });
  }, [modal, utilisateurs]);

  const tousEmployesService = useMemo(() => {
    if (!modal) return [];
    const serviceId = modal.service?.id;
    return utilisateurs.filter(u => {
      if (u.role !== 'employe' || u.statut !== 'actif') return false;
      if (serviceId) return u.service_id === serviceId;
      return true;
    });
  }, [modal, utilisateurs]);

  const handleRemplacer = async (ancienId, nouveauId, equipe) => {
    const rot = getRotation(modal.date, cycles);
    const type_garde = rot.matin === equipe ? 'matin' : rot.soir === equipe ? 'soir' : 'repos';
    await api.post('/equipes/remplacer', { ancien_id: ancienId, nouveau_id: nouveauId, type_garde });
    await chargerDonnees();
  };

  const monService = utilisateur?.service;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-6">
      <div className="max-w-[1600px] mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-500 to-cyan-600 shadow-lg">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Planning médical</h2>
              <p className="text-sm text-slate-500">
                {peutVoirTout ? 'Tous les services — Rotation A · B · C' : 'Mon service — Rotation A · B · C'}
              </p>
            </div>
          </div>
          <button onClick={()=>setShowInfo(!showInfo)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-medium shadow-sm transition">
            <Info className="w-4 h-4"/> Infos rotation
          </button>
        </div>

        {showInfo && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 mb-5">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Settings className="w-4 h-4 text-cyan-600"/> Cycle de rotation — 6 jours
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
              {[
                {jours:'Jours 1–2',matin:cycles[0].matin,soir:cycles[0].soir,repos:cycles[0].repos},
                {jours:'Jours 3–4',matin:cycles[2].matin,soir:cycles[2].soir,repos:cycles[2].repos},
                {jours:'Jours 5–6',matin:cycles[4].matin,soir:cycles[4].soir,repos:cycles[4].repos},
              ].map(cy=>(
                <div key={cy.jours} className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                  <p className="text-xs font-bold text-slate-500 mb-2">{cy.jours}</p>
                  <div className="space-y-1.5">
                    {[
                      {icon:Sun,       cls:'text-amber-500',  label:'Matin', eq:cy.matin},
                      {icon:Moon,      cls:'text-indigo-500', label:'Soir',  eq:cy.soir },
                      {icon:BedDouble, cls:'text-slate-400',  label:'Repos', eq:cy.repos},
                    ].map(row=>(
                      <div key={row.label} className="flex items-center gap-2 text-xs">
                        <row.icon className={`w-3 h-3 ${row.cls}`}/>
                        <span className="text-slate-500 w-10">{row.label}</span>
                        <span className={`font-black ${EQ[row.eq].text}`}>Équipe {row.eq}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400">Référence : 1er janvier 2026 — Équipe A en matinée.</p>
          </div>
        )}

        {isEmploye() && <BandeauMonService service={monService} />}
        {isEmploye() && !monService && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-5 text-sm text-amber-800">
            ⚠️ Votre compte n'est pas encore associé à un service. Contactez un administrateur.
          </div>
        )}

        <LegendEquipes />

        {/* Barre de navigation */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-3 mb-5 flex flex-wrap items-center gap-3">
          <div className="flex rounded-lg border border-slate-200 overflow-hidden flex-shrink-0">
            {[
              { id:'jour',    icon:CalendarDays, label:'Jour'    },
              { id:'semaine', icon:List,         label:'Semaine' },
              { id:'mois',    icon:LayoutGrid,   label:'Mois'    },
            ].map(v=>(
              <button key={v.id} onClick={()=>setVue(v.id)}
                className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition ${vue===v.id?'bg-cyan-500 text-white':'text-slate-600 hover:bg-slate-50'}`}>
                <v.icon className="w-4 h-4"/>{v.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button onClick={()=>naviguer(-1)} className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition">
              <ChevronLeft className="w-4 h-4 text-slate-600"/>
            </button>
            <span className="text-sm font-semibold text-slate-700 min-w-[180px] text-center capitalize">{titreNav}</span>
            <button onClick={()=>naviguer(1)} className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition">
              <ChevronRight className="w-4 h-4 text-slate-600"/>
            </button>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="flex items-center gap-1.5 text-slate-400">
              <Filter className="w-4 h-4"/>
              <span className="text-xs font-semibold uppercase tracking-wider">Équipe</span>
            </div>
            <div className="flex rounded-lg border border-slate-200 overflow-hidden">
              <button onClick={()=>setFiltreEquipe('')}
                className={`px-3 py-2 text-sm font-medium transition ${filtreEquipe===''?'bg-slate-700 text-white':'text-slate-600 hover:bg-slate-50'}`}>
                Toutes
              </button>
              {['A','B','C'].map(eq=>(
                <button key={eq} onClick={()=>setFiltreEquipe(filtreEquipe===eq?'':eq)}
                  className={`px-3 py-2 text-sm font-bold transition border-l border-slate-200 ${filtreEquipe===eq?EQ[eq].bg+' text-white':'text-slate-600 hover:bg-slate-50'}`}>
                  Éq. {eq}
                </button>
              ))}
            </div>
          </div>

          {peutVoirTout && services.length > 1 && (
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Service</span>
              <select onChange={e => setFiltreServiceAdmin(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-200 rounded-lg text-slate-700 focus:ring-2 focus:ring-cyan-500 outline-none bg-white">
                <option value="">Tous les services</option>
                {services.map(s=>(<option key={s.id} value={String(s.id)}>{s.libelle}</option>))}
              </select>
            </div>
          )}

          <button onClick={()=>{ setDateRef(new Date(today)); setMois(today.getMonth()); setAnnee(today.getFullYear()); }}
            className="ml-auto px-3 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition flex-shrink-0">
            Aujourd'hui
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24 text-slate-400">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-cyan-500 border-t-transparent mr-3"/>
            Chargement...
          </div>
        ) : servicesFiltres.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Calendar className="w-12 h-12 mx-auto mb-3 opacity-40"/>
            <p className="font-medium">Aucun service associé à votre compte</p>
          </div>
        ) : (
          <>
            {vue==='jour'    && <VueJour    date={dateRef} services={servicesFiltres} filtreEquipe={filtreEquipe} onOuvrirModal={handleOuvrirModal} cycles={cycles} />}
            {vue==='semaine' && <VueSemaine weekDays={weekDays} today={today} services={servicesFiltres} filtreEquipe={filtreEquipe} onOuvrirModal={handleOuvrirModal} cycles={cycles} />}
            {vue==='mois'    && <VueMois    days={days} today={today} services={servicesFiltres} filtreEquipe={filtreEquipe} onOuvrirModal={handleOuvrirModal} cycles={cycles} />}
          </>
        )}
      </div>

      {modal && (
        <ModalMembres
          equipe={modal.equipe}
          service={modal.service || servicesFiltres[0] || { libelle: 'Tous les services', id: null }}
          date={modal.date}
          membres={membresModal}
          tousEmployes={tousEmployesService}
          peutModifier={peutModifier}
          onFermer={() => setModal(null)}
          onRemplacer={handleRemplacer}
        />
      )}
    </div>
  );
}