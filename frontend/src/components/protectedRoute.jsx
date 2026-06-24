import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Entoure les routes qui nécessitent d'être connecté
// Utilisation dans App.jsx :
// <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
// <Route path="/planning" element={<ProtectedRoute roles={['admin','surveillant_general']}><Planning /></ProtectedRoute>} />

export default function ProtectedRoute({ children, roles = [] }) {
  const { utilisateur, estConnecte } = useAuth();

  if (!estConnecte) {
    return <Navigate to="/connexion" replace />;
  }

  if (roles.length > 0 && !roles.includes(utilisateur?.role)) {
    return <Navigate to="/non-autorise" replace />;
  }

  return children;
}