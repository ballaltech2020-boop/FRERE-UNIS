import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import ChangePassword from './pages/ChangePassword';
import ForgotPassword from './pages/ForgotPassword';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import MainLayout from './components/Layout/MainLayout';
import Dashboard from './pages/Dashboard/Dashboard';
import VenteComptoir from './pages/VenteComptoir/VenteComptoir';
import ToutesVentes from './pages/Ventes/ToutesVentes';
import DetailsVente from './pages/Ventes/DetailsVente';
import MisesEnAttente from './pages/Ventes/MisesEnAttente';
import EtatStock from './pages/Stock/EtatStock';
import Profil from './pages/Profil/Profil';
import Parametres from './pages/Parametres/Parametres';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        
        <Route element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/vente-comptoir" element={<VenteComptoir />} />
          <Route path="/mes-ventes" element={<ToutesVentes />} />
          <Route path="/ventes/details/:id" element={<DetailsVente />} />
          <Route path="/ventes/attente" element={<MisesEnAttente />} />
          <Route path="/stock" element={<EtatStock />} />
          <Route path="/profil" element={<Profil />} />
          <Route path="/parametres" element={<Parametres />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
