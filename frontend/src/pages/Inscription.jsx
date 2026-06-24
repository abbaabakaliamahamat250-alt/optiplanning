import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function Inscription() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]       = useState({ nom: '', email: '', motDePasse: '', confirmMotDePasse: '' });
  const [erreur, setErreur]   = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const strength = (pwd) => {
    if (!pwd) return 0;
    let s = 0;
    if (pwd.length >= 8) s++;
    if (/[A-Z]/.test(pwd)) s++;
    if (/[0-9]/.test(pwd)) s++;
    if (/[^A-Za-z0-9]/.test(pwd)) s++;
    return s;
  };
  const pwdStrength = strength(form.motDePasse);
  const strengthLabel = ['', 'Faible', 'Moyen', 'Fort', 'Très fort'];
  const strengthColor = ['', '#ef4444', '#f59e0b', '#3b82f6', '#10b981'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErreur('');
    if (form.motDePasse !== form.confirmMotDePasse) {
      setErreur('Les mots de passe ne correspondent pas');
      setLoading(false);
      return;
    }
    const resultat = await register({ nom: form.nom, email: form.email, motDePasse: form.motDePasse });
    if (!resultat.succes) {
      setErreur(resultat.message);
      setLoading(false);
    }
    // Si succès, la redirection vers /dashboard est gérée dans AuthContext
  };

  const inputStyle = {
    width: '100%', padding: '11px 14px', fontSize: '14px',
    border: '1.5px solid #e5e7eb', borderRadius: '10px',
    background: '#fff', color: '#111827', outline: 'none',
    transition: 'border-color 0.2s', boxSizing: 'border-box',
  };
  const labelStyle = {
    display: 'block', fontSize: '13px', fontWeight: '600',
    color: '#374151', marginBottom: '8px', letterSpacing: '0.2px',
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f0f4ff', display: 'flex', fontFamily: "'DM Sans', sans-serif" }}>
      {/* Left panel */}
      <div style={{
        width: '40%',
        background: 'linear-gradient(145deg, #1a2b6d 0%, #4338ca 60%, #6366f1 100%)',
        display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
        padding: '60px 48px', position: 'relative', overflow: 'hidden',
      }} className="auth-left">
        <div style={{ position: 'absolute', top: '-80px', left: '-80px', width: '320px', height: '320px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'absolute', bottom: '-60px', right: '-60px', width: '250px', height: '250px', borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', color: '#fff' }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '18px',
            background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 28px', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.25)',
          }}>
            <span style={{ fontSize: '28px' }}>🏥</span>
          </div>
          <h1 style={{ fontSize: '32px', fontWeight: '700', letterSpacing: '-0.5px', marginBottom: '12px' }}>OptiPlanning</h1>
          <p style={{ fontSize: '15px', opacity: 0.75, lineHeight: 1.6, maxWidth: '260px' }}>
            Rejoignez votre équipe et gérez vos plannings efficacement
          </p>
          <div style={{ marginTop: '48px', background: 'rgba(255,255,255,0.1)', borderRadius: '12px', padding: '20px', border: '1px solid rgba(255,255,255,0.15)' }}>
            <p style={{ fontSize: '13px', opacity: 0.8, lineHeight: 1.8, textAlign: 'left' }}>
              ✓ &nbsp;Accès immédiat après inscription<br />
              ✓ &nbsp;Synchronisation avec votre service<br />
              ✓ &nbsp;Notifications personnalisées
            </p>
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 32px' }}>
        <div style={{ width: '100%', maxWidth: '440px' }}>
          <div style={{ marginBottom: '36px' }}>
            <h2 style={{ fontSize: '26px', fontWeight: '700', color: '#111827', marginBottom: '8px', letterSpacing: '-0.4px' }}>
              Créer un compte
            </h2>
            <p style={{ color: '#6b7280', fontSize: '15px' }}>
              Remplissez le formulaire pour rejoindre OptiPlanning
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label style={labelStyle}>Nom complet</label>
              <input type="text" name="nom" value={form.nom} onChange={handleChange} required
                placeholder="Dr. Jean Dupont" style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
            </div>

            <div>
              <label style={labelStyle}>Adresse email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required
                placeholder="vous@hopital.com" style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
            </div>

            <div>
              <label style={labelStyle}>Mot de passe</label>
              <div style={{ position: 'relative' }}>
                <input type={showPass ? 'text' : 'password'} name="motDePasse"
                  value={form.motDePasse} onChange={handleChange} required
                  placeholder="••••••••" style={{ ...inputStyle, paddingRight: '44px' }}
                  onFocus={e => e.target.style.borderColor = '#6366f1'}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{
                  position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af',
                }}>
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
              {form.motDePasse && (
                <div style={{ marginTop: '8px' }}>
                  <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                    {[1,2,3,4].map(i => (
                      <div key={i} style={{
                        flex: 1, height: '3px', borderRadius: '2px',
                        background: i <= pwdStrength ? strengthColor[pwdStrength] : '#e5e7eb',
                        transition: 'background 0.3s',
                      }} />
                    ))}
                  </div>
                  <span style={{ fontSize: '12px', color: strengthColor[pwdStrength] }}>{strengthLabel[pwdStrength]}</span>
                </div>
              )}
            </div>

            <div>
              <label style={labelStyle}>Confirmer le mot de passe</label>
              <input type="password" name="confirmMotDePasse" value={form.confirmMotDePasse}
                onChange={handleChange} required placeholder="••••••••" style={{
                  ...inputStyle,
                  borderColor: form.confirmMotDePasse && form.confirmMotDePasse !== form.motDePasse ? '#ef4444' : '#e5e7eb',
                }}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = form.confirmMotDePasse && form.confirmMotDePasse !== form.motDePasse ? '#ef4444' : '#e5e7eb'} />
              {form.confirmMotDePasse && form.confirmMotDePasse !== form.motDePasse && (
                <p style={{ fontSize: '12px', color: '#ef4444', marginTop: '4px' }}>Les mots de passe ne correspondent pas</p>
              )}
            </div>

            {erreur && (
              <div style={{
                background: '#fef2f2', border: '1px solid #fecaca', borderLeft: '4px solid #ef4444',
                borderRadius: '8px', padding: '12px 14px', color: '#b91c1c', fontSize: '13px',
                display: 'flex', alignItems: 'center', gap: '8px',
              }}>
                <span>⚠️</span> {erreur}
              </div>
            )}

            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '12px',
              background: loading ? '#a5b4fc' : 'linear-gradient(135deg, #4338ca, #6366f1)',
              color: '#fff', border: 'none', borderRadius: '10px',
              fontSize: '15px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s', letterSpacing: '0.2px',
              boxShadow: '0 4px 14px rgba(99,102,241,0.35)',
            }}>
              {loading ? 'Inscription en cours...' : "Créer mon compte →"}
            </button>
          </form>

          <p style={{ textAlign: 'center', color: '#6b7280', fontSize: '14px', marginTop: '24px' }}>
            Vous avez déjà un compte ?{' '}
            <Link to="/connexion" style={{ color: '#4338ca', fontWeight: '600', textDecoration: 'none' }}>
              Se connecter
            </Link>
          </p>
        </div>
      </div>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        @media (max-width: 768px) { .auth-left { display: none !important; } }
      `}</style>
    </div>
  );
}