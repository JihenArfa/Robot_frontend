import React, { useEffect, useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  CartesianGrid, ResponsiveContainer, Legend
} from 'recharts';
import { useMqtt } from './MqttContext';
import './BatteryChart.css';
import BASE_URL from './config';

function BatteryChart() {
  const { messages } = useMqtt();

  const [batteryData, setBatteryData] = useState(() => {
    try {
      const saved = localStorage.getItem('batteryData');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [lastBackendLevel, setLastBackendLevel] = useState(null);
  const [lastMqttLevel, setLastMqttLevel] = useState(null);

  const getLastMqttData = () => {
    try {
      const stored = localStorage.getItem('mqttBatteryData');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  };

  const setLastMqttData = (niveau, timestamp) => {
    localStorage.setItem('mqttBatteryData', JSON.stringify({ niveau, timestamp }));
  };

  useEffect(() => {
    fetch(`${BASE_URL}/api/battery/all`)
      .then(res => res.json())
      .then(data => {
        const sorted = data.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        let formatted = sorted.map(item => ({
          time: new Date(item.timestamp).toLocaleTimeString(),
          niveau: item.niveau,
          timestamp: new Date(item.timestamp).getTime()
        })).slice(-30);

        if (formatted.length > 0) {
          setLastBackendLevel(formatted.at(-1).niveau);
        }

        const mqttData = getLastMqttData();
        if (mqttData && mqttData.timestamp > (formatted.at(-1)?.timestamp || 0)) {
          formatted.push({
            time: new Date(mqttData.timestamp).toLocaleTimeString(),
            niveau: mqttData.niveau,
            timestamp: mqttData.timestamp
          });
          setLastMqttLevel(mqttData.niveau);
        }

        setBatteryData(formatted);
        localStorage.setItem('batteryData', JSON.stringify(formatted));
      })
      .catch(() => {
        const backup = localStorage.getItem('batteryData');
        if (backup) {
          setBatteryData(JSON.parse(backup));
        }
      });
  }, []);

  useEffect(() => {
    const niveauStr = messages['robot/command/niveau_batterie'];

    if (niveauStr !== undefined) {
      const niveau = Number(niveauStr);
      if (!isNaN(niveau)) {
        const now = Date.now();
        setBatteryData(prev => {
          const dernier = prev.at(-1);
          if (dernier && dernier.niveau === niveau && dernier.timestamp === now) {
            return prev;
          }

          const updated = [...prev, {
            time: new Date(now).toLocaleTimeString(),
            niveau,
            timestamp: now
          }].slice(-30);

          setLastMqttData(niveau, now);
          localStorage.setItem('batteryData', JSON.stringify(updated));
          setLastMqttLevel(niveau);

          return updated;
        });
      }
    }
  }, [messages]);

  const dernierNiveau = batteryData.at(-1)?.niveau || 0;

  const tendance = batteryData.length >= 2
    ? batteryData.at(-1).niveau > batteryData.at(-2).niveau
      ? '↗️ En hausse'
      : '↘️ En baisse'
    : null;

  const getBatteryColor = (niveau) => {
    if (niveau >= 70) return '#76b9ed';     
    if (niveau >= 30) return '#f7a8b8';     
    return '#ff6b6b';                       
  };

  return (
    <div className="battery-chart-container">
      <h2>🔋 Niveau de batterie</h2>

      <div className="battery-level-display">
        <div><strong>Tendance actuelle :</strong> <span>{tendance || 'N/A'}</span></div>
      </div>

      {batteryData.length === 0 ? (
        <p className="waiting">⏳ En attente de données batterie...</p>
      ) : (
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart
            data={batteryData}
            syncId="batterySync"
            margin={{ top: 20, right: 40, left: 10, bottom: 20 }}
          >
            <defs>
              <linearGradient id="colorBattery" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={getBatteryColor(dernierNiveau)} stopOpacity={0.7} />
                <stop offset="100%" stopColor={getBatteryColor(dernierNiveau)} stopOpacity={0.1} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="5 5" stroke="#f0f0f0" />
            <XAxis dataKey="time" tick={{ fontSize: 12 }} />
            <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(val) => `${val}%`} labelStyle={{ fontWeight: 'bold' }} />
            <Legend verticalAlign="top" height={36} />
            <Area
              type="monotone"
              dataKey="niveau"
              name="Niveau batterie"
              stroke={getBatteryColor(dernierNiveau)}
              fill="url(#colorBattery)"
              strokeWidth={2.5}
              dot={{ stroke: getBatteryColor(dernierNiveau), strokeWidth: 2, r: 4, fill: '#fff' }}
              animationDuration={700}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default BatteryChart;
