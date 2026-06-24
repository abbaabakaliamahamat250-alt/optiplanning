import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import {
  Calendar, Users, Bell, Eye, EyeOff, AlertTriangle, Loader2,
} from 'lucide-react';

export default function Connexion() {
  const { login } = useAuth();
  const [form, setForm]         = useState({ email: '', motDePasse: '' });
  const [erreur, setErreur]     = useState('');
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErreur('');
    const resultat = await login(form.email, form.motDePasse);
    if (!resultat.succes) setErreur(resultat.message);
    setLoading(false);
  };

  const features = [
    { icon: Calendar, text: 'Plannings automatisés & intelligents' },
    { icon: Users,    text: 'Gestion multi-équipes & services'    },
    { icon: Bell,     text: 'Alertes & notifications en temps réel' },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f0f4ff',
      display: 'flex',
      fontFamily: "'DM Sans', sans-serif",
    }}>
      {/* ── Left panel ─────────────────────────────────────── */}
      <div style={{
        width: '45%',
        background: 'linear-gradient(145deg, #1a2b6d 0%, #2563eb 60%, #3b82f6 100%)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '60px 48px',
        position: 'relative',
        overflow: 'hidden',
      }} className="auth-left">

        {/* Bulles animées */}
        <div style={{
          position: 'absolute', top: '-80px', left: '-80px',
          width: '320px', height: '320px', borderRadius: '50%',
          background: 'rgba(255,255,255,0.05)',
          animation: 'float1 9s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', bottom: '-60px', right: '-60px',
          width: '250px', height: '250px', borderRadius: '50%',
          background: 'rgba(255,255,255,0.07)',
          animation: 'float2 7s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', top: '40%', left: '-40px',
          width: '140px', height: '140px', borderRadius: '50%',
          background: 'rgba(255,255,255,0.04)',
          animation: 'float3 11s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', top: '15%', right: '-30px',
          width: '100px', height: '100px', borderRadius: '50%',
          background: 'rgba(255,255,255,0.06)',
          animation: 'float4 8s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', bottom: '25%', left: '10%',
          width: '60px', height: '60px', borderRadius: '50%',
          background: 'rgba(255,255,255,0.08)',
          animation: 'float5 6s ease-in-out infinite',
        }} />

        {/* Contenu */}
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', color: '#fff' }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '18px',
            background: 'rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 28px',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255,255,255,0.25)',
          }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8"  y1="2" x2="8"  y2="6"/>
              <line x1="3"  y1="10" x2="21" y2="10"/>
            </svg>
          </div>
          <h1 style={{ fontSize: '32px', fontWeight: '700', letterSpacing: '-0.5px', marginBottom: '12px' }}>
            OptiPlanning
          </h1>
          <p style={{ fontSize: '15px', opacity: 0.75, lineHeight: 1.6, maxWidth: '280px' }}>
            Système de gestion des plannings pour établissements de santé
          </p>

          <div style={{ marginTop: '48px', display: 'flex', flexDirection: 'column', gap: '16px', width: '100%', maxWidth: '300px' }}>
            {features.map(({ icon: Icon, text }, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                background: 'rgba(255,255,255,0.1)', borderRadius: '10px',
                padding: '12px 16px', backdropFilter: 'blur(4px)',
                border: '1px solid rgba(255,255,255,0.15)',
              }}>
                <Icon size={18} color="white" strokeWidth={1.8} style={{ flexShrink: 0 }} />
                <span style={{ fontSize: '13px', opacity: 0.9 }}>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right panel ────────────────────────────────────── */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 32px',
      }}>
        <div style={{ width: '100%', maxWidth: '420px' }}>
          <div style={{ marginBottom: '40px' }}>
            <h2 style={{ fontSize: '26px', fontWeight: '700', color: '#111827', marginBottom: '8px', letterSpacing: '-0.4px' }}>
              Bienvenue
            </h2>
            <p style={{ color: '#6b7280', fontSize: '15px' }}>
              Connectez-vous à votre espace de travail
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Email */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '8px', letterSpacing: '0.2px' }}>
                Adresse email
              </label>
              <input
                type="email" name="email" value={form.email}
                onChange={handleChange} required
                placeholder="vous@hopital.com"
                style={{
                  width: '100%', padding: '11px 14px', fontSize: '14px',
                  border: '1.5px solid #e5e7eb', borderRadius: '10px',
                  background: '#fff', color: '#111827', outline: 'none',
                  transition: 'border-color 0.2s', boxSizing: 'border-box',
                }}
                onFocus={e => e.target.style.borderColor = '#2563eb'}
                onBlur={e  => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>

            {/* Mot de passe */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '8px', letterSpacing: '0.2px' }}>
                Mot de passe
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'} name="motDePasse"
                  value={form.motDePasse} onChange={handleChange} required
                  placeholder="••••••••"
                  style={{
                    width: '100%', padding: '11px 44px 11px 14px', fontSize: '14px',
                    border: '1.5px solid #e5e7eb', borderRadius: '10px',
                    background: '#fff', color: '#111827', outline: 'none',
                    transition: 'border-color 0.2s', boxSizing: 'border-box',
                  }}
                  onFocus={e => e.target.style.borderColor = '#2563eb'}
                  onBlur={e  => e.target.style.borderColor = '#e5e7eb'}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{
                    position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: '#9ca3af', display: 'flex', alignItems: 'center', padding: 0,
                  }}
                >
                  {showPass
                    ? <EyeOff size={18} strokeWidth={1.8} />
                    : <Eye    size={18} strokeWidth={1.8} />}
                </button>
              </div>
            </div>

            {/* Erreur */}
            {erreur && (
              <div style={{
                background: '#fef2f2', border: '1px solid #fecaca',
                borderLeft: '4px solid #ef4444',
                borderRadius: '8px', padding: '12px 14px',
                color: '#b91c1c', fontSize: '13px',
                display: 'flex', alignItems: 'center', gap: '8px',
              }}>
                <AlertTriangle size={15} strokeWidth={2} style={{ flexShrink: 0 }} />
                {erreur}
              </div>
            )}

            {/* Bouton */}
            <button
              type="submit" disabled={loading}
              style={{
                width: '100%', padding: '12px',
                background: loading ? '#93c5fd' : 'linear-gradient(135deg, #1d4ed8, #2563eb)',
                color: '#fff', border: 'none', borderRadius: '10px',
                fontSize: '15px', fontWeight: '600',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s', letterSpacing: '0.2px',
                boxShadow: '0 4px 14px rgba(37,99,235,0.35)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              }}
            >
              {loading ? (
                <>
                  <Loader2 size={16} strokeWidth={2} style={{ animation: 'spin 0.7s linear infinite' }} />
                  Connexion...
                </>
              ) : 'Se connecter →'}
            </button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '28px 0' }}>
            <div style={{ flex: 1, height: '1px', background: '#e5e7eb' }} />
            <span style={{ fontSize: '12px', color: '#9ca3af' }}>ou</span>
            <div style={{ flex: 1, height: '1px', background: '#e5e7eb' }} />
          </div>

          <p style={{ textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>
            Pas encore de compte ?{' '}
            <Link to="/inscription" style={{ color: '#2563eb', fontWeight: '600', textDecoration: 'none' }}>
              Créer un compte
            </Link>
          </p>

          <p style={{ textAlign: 'center', marginTop: '40px', color: '#d1d5db', fontSize: '12px' }}>
            OptiPlanning v1.0 · 2026
          </p>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

        @keyframes spin   { to { transform: rotate(360deg); } }

        @keyframes float1 {
          0%,100% { transform: translate(0, 0); }
          33%     { transform: translate(20px, -30px); }
          66%     { transform: translate(-15px, -50px); }
        }
        @keyframes float2 {
          0%,100% { transform: translate(0, 0); }
          33%     { transform: translate(-25px, -20px); }
          66%     { transform: translate(10px, -40px); }
        }
        @keyframes float3 {
          0%,100% { transform: translate(0, 0); }
          50%     { transform: translate(18px, -35px); }
        }
        @keyframes float4 {
          0%,100% { transform: translate(0, 0); }
          40%     { transform: translate(-14px, -24px); }
          80%     { transform: translate(6px, -42px); }
        }
        @keyframes float5 {
          0%,100% { transform: translate(0, 0); }
          60%     { transform: translate(12px, -20px); }
        }

        @media (max-width: 768px) { .auth-left { display: none !important; } }
      `}</style>
    </div>
  );
}