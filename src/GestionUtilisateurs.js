import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FiEdit, 
  FiTrash2, 
  FiSearch,
  FiX
} from 'react-icons/fi';
import { 
  FaChevronLeft, 
  FaChevronRight 
} from 'react-icons/fa';
import {
  MdPerson,
  MdEmail,
  MdLock,
  MdPhone,
  MdPublic,
  MdHome,
  MdCake,
  MdVisibility,
  MdVisibilityOff
} from 'react-icons/md';
import './GestionUtilisateurs.css';
import BASE_URL from './config';

const countries = [
  { name: 'Tunisie', code: '+216', flag: 'https://flagcdn.com/tn.svg', emoji: '🇹🇳' },
  { name: 'France', code: '+33', flag: 'https://flagcdn.com/fr.svg', emoji: '🇫🇷' },
  { name: 'Algérie', code: '+213', flag: 'https://flagcdn.com/dz.svg', emoji: '🇩🇿' },
  { name: 'Maroc', code: '+212', flag: 'https://flagcdn.com/ma.svg', emoji: '🇲🇦' },
  { name: 'Canada', code: '+1', flag: 'https://flagcdn.com/ca.svg', emoji: '🇨🇦' },
  { name: 'Sénégal', code: '+221', flag: 'https://flagcdn.com/sn.svg', emoji: '🇸🇳' },
  { name: 'Belgique', code: '+32', flag: 'https://flagcdn.com/be.svg', emoji: '🇧🇪' },
  { name: 'Allemagne', code: '+49', flag: 'https://flagcdn.com/de.svg', emoji: '🇩🇪' },
  { name: 'Italie', code: '+39', flag: 'https://flagcdn.com/it.svg', emoji: '🇮🇹' },
  { name: 'Espagne', code: '+34', flag: 'https://flagcdn.com/es.svg', emoji: '🇪🇸' },
  { name: 'États-Unis', code: '+1', flag: 'https://flagcdn.com/us.svg', emoji: '🇺🇸' },
  { name: "Côte d'Ivoire", code: '+225', flag: 'https://flagcdn.com/ci.svg', emoji: '🇨🇮' },
];

function GestionUtilisateurs() {
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [message, setMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [activeButton, setActiveButton] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    password: '',
    numero: '',
    pays: '',
    adresse: '',
    role: 'user',
    dateNaissance: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [selectedCode, setSelectedCode] = useState('');

  const token = localStorage.getItem('token');

  const [currentPage, setCurrentPage] = useState(1);
  const utilisateursParPage = 5;

  useEffect(() => {
    if (!token) {
      setMessage('Vous devez être connecté pour voir les utilisateurs.');
      return;
    }

    axios.get(`${BASE_URL}/api/auth/users`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(response => {
        setUtilisateurs(response.data);
        setMessage('');
        setCurrentPage(1); 
      })
      .catch(error => {
        if (error.response && error.response.status === 401) {
          setMessage('Token invalide ou expiré, veuillez vous reconnecter.');
        } else {
          setMessage('Erreur lors de la récupération des utilisateurs.');
        }
      });
  }, [token]);

  const handleModifier = (user) => {
    setActiveButton({ id: user.id, action: 'modifier' });
    setEditingUser(user);
    
    let initialCode = '';
    for (const country of countries) {
      if (user.numero?.startsWith(country.code)) {
        initialCode = country.code;
        break;
      }
    }
    
    setSelectedCode(initialCode);
    
    setFormData({
      nom: user.nom || '',
      prenom: user.prenom || '',
      email: user.email || '',
      password: '',
      numero: initialCode ? user.numero.replace(initialCode, '') : user.numero || '',
      pays: user.pays || '',
      adresse: user.adresse || '',
      role: user.role || 'user',
      dateNaissance: user.dateNaissance ? user.dateNaissance.substring(0, 10) : '',
    });
    setActionMessage('');
  };

  const handleSupprimer = (user) => {
    if (window.confirm(`Voulez-vous vraiment supprimer l'utilisateur "${user.nom}" ?`)) {
      axios.delete(`${BASE_URL}/api/auth/users/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(() => {
          setUtilisateurs(utilisateurs.filter(u => u.id !== user.id));
          setActionMessage(`Utilisateur "${user.nom}" supprimé.`);
          const totalPagesAfterDelete = Math.ceil((utilisateurs.length - 1) / utilisateursParPage);
          if (currentPage > totalPagesAfterDelete && currentPage !== 1) {
            setCurrentPage(totalPagesAfterDelete);
          }
        })
        .catch(() => {
          setActionMessage('Erreur lors de la suppression de l\'utilisateur.');
        });
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const submissionData = {
      ...formData,
      numero: selectedCode + formData.numero
    };

    axios.put(`${BASE_URL}/api/auth/update/${editingUser.id}`, submissionData, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(() => {
        setActionMessage(`Utilisateur "${formData.nom}" mis à jour avec succès.`);
        setUtilisateurs(utilisateurs.map(u =>
          u.id === editingUser.id ? { 
            ...u, 
            ...submissionData, 
            password: undefined 
          } : u
        ));
        setEditingUser(null);
        setActiveButton(null);
      })
      .catch(() => {
        setActionMessage('Erreur lors de la mise à jour.');
      });
  };

  // Filtrer utilisateurs selon recherche
  const utilisateursFiltres = utilisateurs.filter(user =>
    (user.nom ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.email ?? '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination calculs
  const totalPages = Math.max(1, Math.ceil(utilisateursFiltres.length / utilisateursParPage));
  const indexDepart = (currentPage - 1) * utilisateursParPage;
  const utilisateursAffiches = utilisateursFiltres.slice(indexDepart, indexDepart + utilisateursParPage);

  // Navigation pagination
  const goToPrevious = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const goToNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  return (
    <div className="gestion-utilisateurs-container fade-in">
      <header className="gestion-utilisateurs-header">
        <div className="search-bar-container">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Rechercher par nom ou email..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Recherche utilisateur"
            disabled={!!editingUser}
          />
        </div>
      </header>

      <div className={`table-scroll-container ${editingUser ? 'blurred' : ''}`}>
        <table className="table-utilisateurs">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Prénom</th>
              <th>Email</th>
              <th>Numéro</th>
              <th>Pays</th>
              <th>Adresse</th>
              <th>Rôle</th>
              <th>Date de naissance</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {utilisateursAffiches.length > 0 ? (
              utilisateursAffiches.map(user => (
                <tr key={user.id} className="table-row">
                  <td>{user.nom}</td>
                  <td>{user.prenom}</td>
                  <td>{user.email}</td>
                  <td>{user.numero}</td>
                  <td>{user.pays}</td>
                  <td>{user.adresse}</td>
                  <td>{user.role}</td>
                  <td>{user.dateNaissance ? user.dateNaissance.substring(0, 10) : ''}</td>
                  <td className="actions">
                    <button
                      className={`btn-modifier ${activeButton?.id === user.id && activeButton.action === 'modifier' ? 'active-modifier' : ''}`}
                      onClick={() => handleModifier(user)}
                      title={`Modifier ${user.nom}`}
                      aria-label={`Modifier ${user.nom}`}
                      disabled={!!editingUser}
                    >
                      <FiEdit />
                    </button>
                    <button
                      className="btn-supprimer"
                      onClick={() => handleSupprimer(user)}
                      title={`Supprimer ${user.nom}`}
                      aria-label={`Supprimer ${user.nom}`}
                      disabled={!!editingUser}
                    >
                      <FiTrash2 />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="vide-message">Aucun utilisateur trouvé.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {utilisateursFiltres.length > utilisateursParPage && (
        <div className="pagination">
          <FaChevronLeft
            className={`pagination-arrow-icon ${currentPage === 1 ? 'disabled' : ''}`}
            onClick={goToPrevious}
            aria-label="Page précédente"
            title="Page précédente"
          />
          <span className="pagination-info">
            Page {currentPage} / {totalPages}
          </span>
          <FaChevronRight
            className={`pagination-arrow-icon ${currentPage === totalPages ? 'disabled' : ''}`}
            onClick={goToNext}
            aria-label="Page suivante"
            title="Page suivante"
          />
        </div>
      )}

      {message && <p className="message-error">{message}</p>}
      {actionMessage && <p className="action-message">{actionMessage}</p>}

      {editingUser && (
        <div className="modal-overlay">
          <div className="compact-edit-modal">
            <div className="modal-header">
              {/* <button 
                className="close-button" 
                onClick={() => {
                  setEditingUser(null);
                  setActiveButton(null);
                  setActionMessage('');
                }}
              >
                <FiX />
              </button> */}
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Nom</label>
                  <div className="input-icon">
                    <MdPerson className="icon" />
                    <input
                      type="text"
                      name="nom"
                      value={formData.nom}
                      onChange={handleChange}
                      placeholder="Nom"
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Prénom</label>
                  <div className="input-icon">
                    <MdPerson className="icon" />
                    <input
                      type="text"
                      name="prenom"
                      value={formData.prenom}
                      onChange={handleChange}
                      placeholder="Prénom"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label>Email</label>
                <div className="input-icon">
                  <MdEmail className="icon" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Email"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Mot de passe</label>
                  <div className="input-icon">
                    <MdLock className="icon" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Laisser vide si inchangé"
                    />
                    <span
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                      role="button"
                      tabIndex={0}
                    >
                      {showPassword ? <MdVisibility /> : <MdVisibilityOff />}
                    </span>
                  </div>
                </div>
                <div className="form-group">
                  <label>Date de naissance</label>
                  <div className="input-icon">
                    <MdCake className="icon" />
                    <input
                      type="date"
                      name="dateNaissance"
                      value={formData.dateNaissance}
                      onChange={handleChange}
                      max={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Pays</label>
                  <div className="input-icon country-select">
                    <MdPublic className="icon" />
                    <select
                      value={selectedCode}
                      onChange={e => setSelectedCode(e.target.value)}
                      required
                    >
                      <option value="">-- Sélectionnez pays --</option>
                      {countries.map((country, i) => (
                        <option key={`${country.code}-${i}`} value={country.code}>
                          {country.emoji} {country.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Numéro</label>
                  <div className="input-icon phone-group">
                    <MdPhone className="icon" />
                    <span className="country-code">{selectedCode || '+--'}</span>
                    <input
                      type="tel"
                      name="numero"
                      value={formData.numero}
                      onChange={e => setFormData({
                        ...formData,
                        numero: e.target.value.replace(/\D/g, '')
                      })}
                      placeholder="Numéro"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Adresse</label>
                  <div className="input-icon">
                    <MdHome className="icon" />
                    <input
                      type="text"
                      name="adresse"
                      value={formData.adresse}
                      onChange={handleChange}
                      placeholder="Adresse"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Rôle</label>
                  <div className="radio-group">
                    <label>
                      <input
                        type="radio"
                        name="role"
                        value="user"
                        checked={formData.role === 'user'}
                        onChange={handleChange}
                      />
                      Utilisateur
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="role"
                        value="ADMIN"
                        checked={formData.role === 'ADMIN'}
                        onChange={handleChange}
                      />
                      Admin
                    </label>
                  </div>
                </div>
              </div>

              <div className="form-buttons">
                <button type="submit" className="btn-save">Enregistrer</button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingUser(null);
                    setActiveButton(null);
                    setActionMessage('');
                  }}
                  className="btn-cancel"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default GestionUtilisateurs;