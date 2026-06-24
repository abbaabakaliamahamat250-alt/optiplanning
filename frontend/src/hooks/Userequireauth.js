import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Protège une page — redirige si pas connecté ou mauvais rôle
// Utilisation : useRequireAuth(['admin', 'surveillant_general'])
export const useRequireAuth = (rolesAutorises = []) => {
  const { utilisateur, estConnecte } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!estConnecte) {
      navigate('/connexion');
      return;
    }
    if (rolesAutorises.length > 0 && !rolesAutorises.includes(utilisateur?.role)) {
      navigate('/non-autorise');
    }
  }, [estConnecte, utilisateur, rolesAutorises, navigate]);

  return { utilisateur, estConnecte };
};