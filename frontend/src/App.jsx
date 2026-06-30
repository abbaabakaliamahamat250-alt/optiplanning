import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Services from './pages/Services';
import Messages from './pages/Messages';
import Connexion from './pages/Connexion';
import Inscription from './pages/Inscription';
import Dashboard from './pages/Dashboard';
import Planning from './pages/Planning';
import Demande from './pages/Demande';
import Employes from './pages/Employes';
import EquipesService from './pages/EquipesService';
import RotationConfig from './pages/RotationConfig';

function Layout() {
  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Routes publiques */}
          <Route path="/connexion" element={<Connexion />} />
          <Route path="/inscription" element={<Inscription />} />
          <Route path="/" element={<Navigate to="/connexion" replace />} />

          {/* Routes protégées avec Sidebar */}
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/planning" element={<Planning />} />
            <Route path="/demandes" element={<Demande />} />
            <Route path="/employes" element={
              <ProtectedRoute roles={['admin', 'surveillant_general']}>
                <Employes />
              </ProtectedRoute>
            } />
            <Route path="/equipes" element={
              <ProtectedRoute roles={['admin', 'surveillant_general']}>
                <EquipesService />
              </ProtectedRoute>
            } />
            <Route path="/messages" element={<Messages />} />
            <Route path="/services" element={
              <ProtectedRoute roles={['admin', 'surveillant_general']}>
                <Services />
              </ProtectedRoute>
            } />
            <Route path="/rotation-config" element={
              <ProtectedRoute roles={['surveillant_general', 'admin']}>
                <RotationConfig />
              </ProtectedRoute>
            } />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/connexion" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}