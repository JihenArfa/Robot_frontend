import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSearchParams, useNavigate } from 'react-router-dom';
import './ResetPassword.css'; 
import BASE_URL from './config';

function ResetPassword() {
  const [params] = useSearchParams();
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const token = params.get('token');

  useEffect(() => {
    if (!token) {
      setMessage("Lien invalide ou expiré.");
    }
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newPassword) {
      setMessage("Le nouveau mot de passe est requis.");
      return;
    }

    try {
      const response = await axios.post(`${BASE_URL}/api/auth/reset-password`, {
        token,
        newPassword,
      });
      setMessage(response.data);
      setTimeout(() => navigate('/'), 3000); 
    } catch (error) {
      setMessage(
        error.response?.data || "Erreur lors de la réinitialisation du mot de passe."
      );
    }
  };

  return (
    <div className="reset-password-page">
      <div className="reset-password-box">
        <h2>Réinitialiser le mot de passe</h2>
        <form onSubmit={handleSubmit}>
          <label>Nouveau mot de passe :</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            placeholder="Entrez un nouveau mot de passe"
          />
          <button type="submit">Valider</button>
        </form>
        {message && <p className="message">{message}</p>}
      </div>
    </div>
  );
}

export default ResetPassword;
