import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import VerifyOTP from './pages/VerifyOTP';
import ChangePassword from './pages/ChangePassword';
import ForgotPassword from './pages/ForgotPassword';
import Home from './pages/Home';
import MainLayout from './components/Layout/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';
import useSessionPersistence from './hooks/useSessionPersistence';
import Dashboard from './pages/Dashboard/Dashboard';
import Fournisseurs from './pages/Fournisseurs/Fournisseurs';
import AjouterFournisseur from './pages/Fournisseurs/AjouterFournisseur';
import ListClients from './pages/Clients/ListClients';
import ClientsPartenaires from './pages/Clients/ClientsPartenaires';
import ValidationInscriptions from './pages/Clients/ValidationInscriptions';
import ToutesVentes from './pages/Ventes/ToutesVentes';
import RecapitulatifCaisse from './pages/Ventes/RecapitulatifCaisse';
import MisesEnAttente from './pages/Ventes/MisesEnAttente';
import EtatStock from './pages/Stock/EtatStock';
import HorairesAcces from './pages/Parametres/HorairesAcces';
import PointsVente from './pages/PointsVente/PointsVente';
import AjouterPOS from './pages/PointsVente/AjouterPOS';
import DetailsPOS from './pages/PointsVente/DetailsPOS';
import GestionVendeurs from './pages/PointsVente/GestionVendeurs';
import FermetureCaisse from './pages/PointsVente/FermetureCaisse';
import VentesPointVente from './pages/PointsVente/VentesPointVente';
import CaissePointVente from './pages/PointsVente/CaissePointVente';
import Utilisateurs from './pages/Utilisateurs/Utilisateurs';
import AjouterUtilisateur from './pages/Utilisateurs/AjouterUtilisateur';
import DetailsUtilisateur from './pages/Utilisateurs/DetailsUtilisateur';
import ModifierUtilisateur from './pages/Utilisateurs/ModifierUtilisateur';
import AdressesUtilisateur from './pages/Utilisateurs/AdressesUtilisateur';
import AjouterPOSUser from './pages/Utilisateurs/AjouterPOSUser';
import ModifierPOSUser from './pages/Utilisateurs/ModifierPOSUser';
import MonProfil from './pages/Profil/MonProfil';
import Pays from './pages/Adresses/Pays';
import Regions from './pages/Adresses/Regions';
import Villes from './pages/Adresses/Villes';
import './App.css';

function App() {
  // Gérer la persistance de session et le refresh proactif des tokens
  useSessionPersistence();
  
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        
        <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<Dashboard />} />
          
          {/* Profil */}
          <Route path="/profil" element={<MonProfil />} />
          
          {/* Fournisseurs */}
          <Route path="/fournisseurs" element={<Fournisseurs />} />
          <Route path="/fournisseurs/ajouter" element={<AjouterFournisseur />} />
          
          {/* Clients */}
          <Route path="/clients" element={<ListClients />} />
          <Route path="/clients/partenaires" element={<ClientsPartenaires />} />
          <Route path="/clients/validation-inscriptions" element={<ValidationInscriptions />} />
          
          {/* Ventes */}
          <Route path="/ventes" element={<ToutesVentes />} />
          <Route path="/ventes/caisse" element={<RecapitulatifCaisse />} />
          <Route path="/ventes/attente" element={<MisesEnAttente />} />
          
          {/* Stock */}
          <Route path="/stock" element={<EtatStock />} />
          
          {/* Paramètres */}
          <Route path="/parametres/horaires-acces" element={<HorairesAcces />} />
          
          {/* Points de vente */}
          <Route path="/points-vente" element={<PointsVente />} />
          <Route path="/points-vente/ajouter" element={<AjouterPOS />} />
          <Route path="/points-vente/:id" element={<DetailsPOS />} />
          <Route path="/points-vente/:id/ventes" element={<VentesPointVente />} />
          <Route path="/points-vente/:id/vendeurs" element={<GestionVendeurs />} />
          <Route path="/points-vente/:id/caisse" element={<CaissePointVente />} />
          <Route path="/points-vente/:id/fermeture-caisse" element={<FermetureCaisse />} />
          
          {/* Utilisateurs Système */}
          <Route path="/utilisateurs" element={<Utilisateurs />} />
          <Route path="/utilisateurs/ajouter" element={<AjouterUtilisateur />} />
          <Route path="/utilisateurs/:id" element={<DetailsUtilisateur />} />
          <Route path="/utilisateurs/modifier/:id" element={<ModifierUtilisateur />} />
          <Route path="/utilisateurs/:id/adresses" element={<AdressesUtilisateur />} />
          
          {/* Utilisateurs POS */}
          <Route path="/utilisateurs/ajouter-pos" element={<AjouterPOSUser />} />
          <Route path="/utilisateurs/pos/:id" element={<ModifierPOSUser />} />
          
          {/* Adresses */}
          <Route path="/adresses/pays" element={<Pays />} />
          <Route path="/adresses/regions" element={<Regions />} />
          <Route path="/adresses/villes" element={<Villes />} />
          
          {/* Placeholder routes - à développer */}
          <Route path="/*" element={
            <div style={{ padding: '40px', textAlign: 'center' }}>
              <h2>Page en cours de développement 🚧</h2>
              <p>Cette page sera disponible prochainement</p>
            </div>
          } />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
