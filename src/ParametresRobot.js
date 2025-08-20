import React, { useState, useEffect } from 'react';
import {
  FiRefreshCw, FiWifi, FiVolume2, FiClock,
  FiSliders, FiMapPin, FiBattery
} from 'react-icons/fi';
import { useMqtt } from './MqttContext';
import './ParametresRobot.css';

function ParametresRobot() {
  const { messages, publish } = useMqtt();

  const [fuseauHoraire, setFuseauHoraire] = useState('UTC+1');
  const [distanceSeuil, setDistanceSeuil] = useState(50);
  const [niveauBatterie, setNiveauBatterie] = useState(0);
  const [ssidWifi, setSsidWifi] = useState('');
  const [wifiList, setWifiList] = useState([]);
  const [passwordWifi, setPasswordWifi] = useState('');
  const [volumeVoix, setVolumeVoix] = useState(50);
  const [vitesseDeplacement, setVitesseDeplacement] = useState(5);
  const [redemarrer, setRedemarrer] = useState(false);
  const [showWifiForm, setShowWifiForm] = useState(false);

  useEffect(() => {
    if (messages['robot/command/fuseau']) setFuseauHoraire(messages['robot/command/fuseau']);
    if (messages['robot/command/distance_seuil']) setDistanceSeuil(Number(messages['robot/command/distance_seuil']));
    if (messages['robot/command/volume']) setVolumeVoix(Number(messages['robot/command/volume']));
    if (messages['robot/command/vitesse']) setVitesseDeplacement(Number(messages['robot/command/vitesse']));
    if (messages['robot/command/redemarrer']) setRedemarrer(messages['robot/command/redemarrer'] === '1');
    if (messages['robot/command/reseau_wifi_ssid']) setSsidWifi(messages['robot/command/reseau_wifi_ssid']);
    if (messages['robot/command/reseau_wifi_password']) setPasswordWifi(messages['robot/command/reseau_wifi_password']);
    if (messages['robot/command/niveau_batterie']) setNiveauBatterie(Number(messages['robot/command/niveau_batterie']));
    if (messages['robot/response/wifi_list']) {
      try {
        setWifiList(JSON.parse(messages['robot/response/wifi_list']));
        setShowWifiForm(true);
      } catch {
        setWifiList([]);
        setShowWifiForm(false);
      }
    }
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('fuseauHoraire', fuseauHoraire);
    localStorage.setItem('distanceSeuil', distanceSeuil.toString());
    localStorage.setItem('ssidWifi', ssidWifi);
    localStorage.setItem('passwordWifi', passwordWifi);
    localStorage.setItem('volumeVoix', volumeVoix.toString());
    localStorage.setItem('vitesseDeplacement', vitesseDeplacement.toString());
    localStorage.setItem('redemarrer', redemarrer.toString());
  }, [fuseauHoraire, distanceSeuil, ssidWifi, passwordWifi, volumeVoix, vitesseDeplacement, redemarrer]);

  const envoyerParametres = async () => {
    try {
      await Promise.all([
        publish('robot/command/fuseau', fuseauHoraire),
        publish('robot/command/distance_seuil', distanceSeuil.toString()),
        publish('robot/command/reseau_wifi_ssid', ssidWifi),
        publish('robot/command/reseau_wifi_password', passwordWifi),
        publish('robot/command/volume', volumeVoix.toString()),
        publish('robot/command/vitesse', vitesseDeplacement.toString()),
        publish('robot/command/redemarrer', redemarrer ? '1' : '0'),
      ]);
      alert('✅ Paramètres envoyés avec succès !');
    } catch {
      alert('⚠️ Erreur lors de l’envoi des paramètres.');
    }
  };

  const handleScanWifi = () => {
    publish('robot/command/scan_wifi', 'scan');
    setShowWifiForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    envoyerParametres();
  };

  return (
    <div className="settings-container">
      <h1 className="title"><FiSliders /> Réglages du Robot</h1>
      <form className="settings-grid" onSubmit={handleSubmit}>
        <div className="setting-item">
          <label><FiClock /> Fuseau horaire</label>
          <select value={fuseauHoraire} onChange={e => setFuseauHoraire(e.target.value)}>
            {Array.from({ length: 25 }, (_, i) => {
              const offset = i - 12;
              const val = `UTC${offset >= 0 ? '+' : ''}${offset}`;
              return <option key={val} value={val}>{val}</option>;
            })}
          </select>
        </div>

        <div className="setting-item">
          <label><FiMapPin /> Distance seuil (cm)</label>
          <input type="number" min={1} max={500} value={distanceSeuil} onChange={e => setDistanceSeuil(Number(e.target.value))} />
        </div>

        <div className="setting-item">
          <label><FiBattery /> Niveau batterie</label>
          <input type="number" value={niveauBatterie} readOnly />
        </div>

        <div className="setting-item wifi-settings">
          <label><FiWifi /> Wi-Fi</label>
          {!showWifiForm ? (
            <button type="button" className="btn-scan" onClick={handleScanWifi}>🔍 Scanner</button>
          ) : (
            <>
              <select value={ssidWifi} onChange={e => setSsidWifi(e.target.value)}>
                <option value="">-- Choisir un réseau --</option>
                {wifiList.map((ssid, i) => (
                  <option key={i} value={ssid}>{ssid}</option>
                ))}
              </select>
              <input type="password" placeholder="Mot de passe" value={passwordWifi} onChange={e => setPasswordWifi(e.target.value)} />
            </>
          )}
        </div>

        <div className="setting-item">
          <label><FiVolume2 /> Volume</label>
          <input type="range" min={0} max={100} value={volumeVoix} onChange={e => setVolumeVoix(Number(e.target.value))} />
          <div>{volumeVoix}%</div>
        </div>

        <div className="setting-item">
          <label><FiSliders /> Vitesse</label>
          <input type="range" min={1} max={10} value={vitesseDeplacement} onChange={e => setVitesseDeplacement(Number(e.target.value))} />
          <div>{vitesseDeplacement}</div>
        </div>

        <div className="setting-item checkbox-label">
          <input type="checkbox" checked={redemarrer} onChange={() => setRedemarrer(!redemarrer)} />
          <label><FiRefreshCw /> Redémarrer</label>
        </div>

        <div className="btn-footer full-width">
          <button type="submit" className="btn-save">💾 Sauvegarder</button>
        </div>
      </form>
    </div>
  );
}

export default ParametresRobot;
