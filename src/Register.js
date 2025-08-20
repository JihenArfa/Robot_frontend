import React, { useState } from 'react';
import axios from 'axios';
import {
  MdPerson,
  MdEmail,
  MdLock,
  MdPhone,
  MdPublic,
  MdVisibility,
  MdVisibilityOff,
  MdSmartToy
} from 'react-icons/md';
import './Register.css';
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

function Register() {
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedCode, setSelectedCode] = useState('');
  const [numero, setNumero] = useState('');
  const [role, setRole] = useState('user');
  const [notRobot, setNotRobot] = useState(false);
  const [dateNaissance, setDateNaissance] = useState('');
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const selectedCountry = countries.find(c => c.code === selectedCode);

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!nom || !prenom || !email || !password || !confirmPassword || !selectedCode || !numero || !dateNaissance) {
      setMessage('Tous les champs sont obligatoires.');
      return;
    }
    if (password !== confirmPassword) {
      setMessage('Les mots de passe ne correspondent pas.');
      return;
    }
    if (!notRobot) {
      setMessage("Veuillez confirmer que vous n'êtes pas un robot.");
      return;
    }

    try {
      await axios.post(`${BASE_URL}/api/auth/register`, {
        nom,
        prenom,
        email,
        password,
        confirmPassword,
        pays: selectedCountry?.name || '',
        numero: selectedCode + numero,
        role,
        notRobot,
        dateNaissance,
      });

      setMessage('✅ Compte créé avec succès.');
    } catch (error) {
      setMessage(error.response?.data || "❌ Erreur lors de l'inscription.");
    }
  };

  return (
    <div className="register-page">
      <form className="register-form" onSubmit={handleRegister}>
        <div className="form-row">
          <div>
            <label>Nom</label>
            <div className="input-icon">
              <MdPerson className="icon" />
              <input
                type="text"
                value={nom}
                onChange={e => setNom(e.target.value)}
                placeholder="Votre nom"
                required
              />
            </div>
          </div>
          <div>
            <label>Prénom</label>
            <div className="input-icon">
              <MdPerson className="icon" />
              <input
                type="text"
                value={prenom}
                onChange={e => setPrenom(e.target.value)}
                placeholder="Votre prénom"
                required
              />
            </div>
          </div>
        </div>

        <div style={{ marginTop: '1rem' }}>
          <label>Email</label>
          <div className="input-icon">
            <MdEmail className="icon" />
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="exemple@gmail.com"
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div>
            <label>Mot de passe</label>
            <div className="input-icon">
              <MdLock className="icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Mot de passe"
                required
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
          <div>
            <label>Confirmer mot de passe</label>
            <div className="input-icon">
              <MdLock className="icon" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Confirmez le mot de passe"
                required
              />
              <span
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                role="button"
                tabIndex={0}
              >
                {showConfirmPassword ? <MdVisibility /> : <MdVisibilityOff />}
              </span>
            </div>
          </div>
        </div>

        <div className="form-row">
          <div>
            <label>Pays</label>
            <div className="input-icon country-select">
              <MdPublic className="icon" />
              <select
                value={selectedCode}
                onChange={e => setSelectedCode(e.target.value)}
                required
              >
                <option value="">-- Sélectionnez indicatif pays --</option>
                {countries.map((country, i) => (
                  <option key={`${country.code}-${i}`} value={country.code}>
                    {country.emoji} {country.code} – {country.name}
                  </option>
                ))}
              </select>
              {selectedCountry && (
                <img
                  src={selectedCountry.flag}
                  alt={selectedCountry.name}
                  className="country-flag"
                />
              )}
            </div>
          </div>

          <div>
            <label>Numéro de téléphone</label>
            <div className="input-icon phone-group">
              <MdPhone className="icon" />
              <span className="country-code">{selectedCode || '+--'}</span>
              <input
                type="tel"
                value={numero}
                onChange={e => setNumero(e.target.value.replace(/\D/g, ''))}
                placeholder="Votre numéro"
                required
              />
            </div>
          </div>
        </div>

        <div className="form-row">
          <div>
            <label>Date de naissance</label>
            <div className="input-icon">
              <input
                type="date"
                value={dateNaissance}
                onChange={e => setDateNaissance(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
          </div>

          <div>
            <label>Rôle</label>
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  name="role"
                  value="user"
                  checked={role === 'user'}
                  onChange={e => setRole(e.target.value)}
                />
                Utilisateur
              </label>
              <label>
                <input
                  type="radio"
                  name="role"
                  value="ADMIN"
                  checked={role === 'ADMIN'}
                  onChange={e => setRole(e.target.value)}
                />
                Admin
              </label>
            </div>
          </div>
        </div>

      
        <div className="checkbox-wrapper">
          <input
            type="checkbox"
            id="notRobot"
            checked={notRobot}
            onChange={e => setNotRobot(e.target.checked)}
          />
          <label htmlFor="notRobot">
            <MdSmartToy className="robot-icon" />
            Je ne suis pas un robot
          </label>
        </div>

        <button type="submit">S'inscrire</button>

        {message && (
          <p className={`message ${message.includes('succès') ? 'success' : 'error'}`}>
            {message}
          </p>
        )}
      </form>
    </div>
  );
}

export default Register;
