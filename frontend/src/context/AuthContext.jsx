import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { connexion as loginAPI, inscription as inscriptionAPI } from '../api/services';
import api from '../api/axios';

const AuthContext = createContext();

export function AuthProvider({ children }) {

  const [utilisateur, setUtilisateur] = useState(() => {
    const u = localStorage.getItem('utilisateur');
    return u ? JSON.parse(u) : null;
  });

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    api.get('/auth/me')
      .then(res => {
        const userData = res.data;
        localStorage.setItem('utilisateur', JSON.stringify(userData));
        setUtilisateur(userData);
      })
      .catch(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('utilisateur');
        setUtilisateur(null);
      });
  }, []);

  const login = async (email, motDePasse) => {
    try {
      const res = await loginAPI({ email, motDePasse });
      const { token, utilisateur: userData } = res.data;
      localStorage.setItem('token', token);
      localStorage.setItem('utilisateur', JSON.stringify(userData));
      setUtilisateur(userData);
      api.get('/auth/me').then(r => {
        localStorage.setItem('utilisateur', JSON.stringify(r.data));
        setUtilisateur(r.data);
      });
      navigate('/dashboard');
      return { succes: true };
    } catch (error) {
      return {
        succes: false,
        message: error.response?.data?.message || 'Erreur de connexion',
      };
    }
  };

  const register = async (donnees) => {
    try {
      await inscriptionAPI(donnees);
      navigate('/connexion');
      return { succes: true };
    } catch (error) {
      return {
        succes: false,
        message: error.response?.data?.message || "Erreur lors de l'inscription",
      };
    }
  };

  // ── DECONNEXION — exposée sous DEUX noms pour compatibilité ──────
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('utilisateur');
    setUtilisateur(null);
    navigate('/connexion');
  };
  const deconnexion = logout; // alias utilisé par Navbar.jsx

  const isAdmin       = () => utilisateur?.role === 'admin';
  const isSurveillant = () => utilisateur?.role === 'surveillant_general';
  const isEmploye     = () => utilisateur?.role === 'employe';
  const hasRole       = (...roles) => roles.includes(utilisateur?.role);

  return (
    <AuthContext.Provider value={{
      utilisateur,
      login,
      register,
      logout,
      deconnexion,   // ← alias pour Navbar
      isAdmin,
      isSurveillant,
      isEmploye,
      hasRole,
      estConnecte: !!utilisateur,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);