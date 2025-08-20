import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { MdEmail, MdLock } from 'react-icons/md';
import { AiOutlineEye, AiOutlineEyeInvisible } from 'react-icons/ai';
import './Login.css';
import logo from './logo.png';
import BASE_URL from './config';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      if (!email || !password)
        throw new Error('Les champs email et mot de passe doivent être remplis.');

      const response = await axios.post(`${BASE_URL}/api/auth/login`, { email, password });

      if (response.data.token && response.data.role) {
        setMessage('Connexion réussie !');
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('role', response.data.role);

        const role = response.data.role.trim().toUpperCase();
        console.log('Role reçu:', role);

        if (role === 'ADMIN') {
          navigate('/VisageRobot');
        } else {
          // Pas de redirection, on reste sur la page login
          setMessage('Vous n’avez pas les droits pour accéder à cette page.');
        }
      } else {
        setMessage('Réponse inattendue du serveur.');
      }
    } catch (error) {
      if (error.response?.status === 401) {
        setMessage('Email ou mot de passe incorrect');
      } else if (error.response) {
        setMessage('Erreur serveur : ' + error.response.statusText);
      } else if (error.request) {
        setMessage('Pas de réponse du serveur.');
      } else {
        setMessage(error.message || 'Erreur inconnue.');
      }
    }
  };

  return (
    <div className="login-page">
      <div className="login-box">
        <img src={logo} alt="Logo" className="logo" />
        <form onSubmit={handleLogin} autoComplete="off" noValidate>
          <div className="form-group">
            <label htmlFor="email">Adresse email</label>
            <div className="input-icon">
              <MdEmail className="icon" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Votre adresse email"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Mot de passe</label>
            <div className="input-icon">
              <MdLock className="icon" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Votre mot de passe"
              />
              <span
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                role="button"
                tabIndex={0}
              >
                {showPassword ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
              </span>
            </div>
          </div>

          <button type="submit">Se connecter</button>

          {message && (
            <p
              className={`message ${
                message.toLowerCase().includes('réussie') ? 'success' : 'error'
              }`}
            >
              {message}
            </p>
          )}
        </form>

        <p className="forgot-link">
          <Link to="/forgot-password">Mot de passe oublié ?</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
