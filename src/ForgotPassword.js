import React, { useState } from 'react';
import axios from 'axios';
import './Login.css';
import BASE_URL from './config';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(`${BASE_URL}/api/auth/forgot-password`, { email });
      setMessage(response.data.message || 'Un e-mail de réinitialisation a été envoyé.');
    } catch (error) {
      if (error.response && error.response.data && error.response.data.message) {
        setMessage(error.response.data.message);
      } else {
        setMessage('Une erreur est survenue. Veuillez réessayer plus tard.');
      }
    }
  };

  return (
    <div className="login-page">
      <div className="login-box">
        <h2>Mot de passe oublié</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Entrez votre adresse e-mail</label>
            <input
              id="email"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <button type="submit">Envoyer le lien</button>
          {message && <p className="message">{message}</p>}
        </form>
      </div>
    </div>
  );
}

export default ForgotPassword;
