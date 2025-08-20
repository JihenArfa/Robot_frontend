import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  FaHome,
  FaHistory,
  FaUsersCog,
  FaCogs,
  FaUserPlus,
  FaDoorOpen,
  FaBars,
  FaBatteryFull,
} from 'react-icons/fa';
import './Navbar.css';
import BASE_URL from './config';

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    const token = localStorage.getItem('token');
    try {
      await axios.post(
        `${BASE_URL}/api/auth/logout`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
    } catch (error) {
      console.error('Erreur logout backend:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      setMenuOpen(false);
      navigate('/login');
    }
  };

  return (
    <nav className="navbar">
      <ul className="navbar-links">
        <li>
          <NavLink to="/VisageRobot" className={({ isActive }) => (isActive ? 'active' : '')}>
            <FaHome className="icon" /> Accueil
          </NavLink>
        </li>
        <li>
          <NavLink to="/HistoriqueRobot" className={({ isActive }) => (isActive ? 'active' : '')}>
            <FaHistory className="icon" /> Historique Robot
          </NavLink>
        </li>
        <li>
          <NavLink to="/utilisateurs" className={({ isActive }) => (isActive ? 'active' : '')}>
            <FaUsersCog className="icon" /> Gestion Utilisateurs
          </NavLink>
        </li>
        <li>
          <NavLink to="/reglages" className={({ isActive }) => (isActive ? 'active' : '')}>
            <FaCogs className="icon" /> Paramètres
          </NavLink>
        </li>
        <li>
          <NavLink to="/Register" className={({ isActive }) => (isActive ? 'active' : '')}>
            <FaUserPlus className="icon" /> Créer un compte
          </NavLink>
        </li>
        <li>
          <NavLink to="/BatteryChart" className={({ isActive }) => (isActive ? 'active' : '')}>
            <FaBatteryFull className="icon" /> Niveau de batterie
          </NavLink>
        </li>
      </ul>

      {/* Menu déconnexion à droite */}
      <div className="navbar-logout-menu">
        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu utilisateur"
          type="button"
        >
          <FaBars />
        </button>

        {menuOpen && (
          <ul className="dropdown-menu" role="menu">
            <li
              className="logout-link"
              onClick={handleLogout}
              role="menuitem"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handleLogout();
              }}
            >
              <FaDoorOpen className="icon logout-icon" /> Déconnexion
            </li>
          </ul>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
