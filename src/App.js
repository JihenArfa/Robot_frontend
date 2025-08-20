import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

import Login from './Login';
import Register from './Register';
import ParametresRobot from './ParametresRobot';
import GestionUtilisateurs from './GestionUtilisateurs';
// import MqttClient from './MqttClient';
import VisageRobot from './VisageRobot';
import HistoriqueRobot from './HistoriqueRobot';
import Navbar from './Navbar';
import BatteryChart from './BatteryChart';
import ResetPassword from './ResetPassword';
import ForgotPassword from './ForgotPassword';

import { MqttProvider } from './MqttContext';  // <-- Assure-toi que c'est bien un export nommé

// Layout qui décide d’afficher ou non la navbar selon la route
function AppLayout() {
  const location = useLocation();
  const hideNavbar = location.pathname === '/login' || location.pathname === '/register';

  return (
    <>
      {!hideNavbar && <Navbar />}
      <main style={{ padding: '20px' }}>
        <Routes>
          <Route path="/reglages" element={<ParametresRobot />} />
          <Route path="/utilisateurs" element={<GestionUtilisateurs />} />
          {/* <Route path="/MqttClient" element={<MqttClient />} /> */}
          <Route path="/VisageRobot" element={<VisageRobot />} />
          <Route path="/HistoriqueRobot" element={<HistoriqueRobot />} />
          <Route path="/batterychart" element={<BatteryChart />} />
          <Route path="/register" element={<Register />} />
          {/* Redirection par défaut si route inconnue */}
        </Routes>
      </main>
    </>
  );
}

function App() {
  return (
    <MqttProvider>
      <BrowserRouter>
        <Routes>
          {/* Redirection racine vers login */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Routes sans Navbar */}
          <Route path="/login" element={<Login />} />
<Route path="/reset-password" element={<ResetPassword />} />
             <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Routes avec Navbar */}
          <Route path="/*" element={<AppLayout />} />
   
        </Routes>
      </BrowserRouter>
    </MqttProvider>
  );
}

export default App;
