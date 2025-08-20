import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import mqtt from 'mqtt';

const BROKER_URL = 'wss://broker.emqx.io:8084/mqtt';

const MqttContext = createContext();

export function MqttProvider({ children }) {
  const clientRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState({}); 

  useEffect(() => {
    const client = mqtt.connect(BROKER_URL, {
      clientId: `global-client-${Math.random().toString(16).slice(2, 8)}`,
      reconnectPeriod: 1000,
      clean: true,
    });

    clientRef.current = client;

    client.on('connect', () => {
      setConnected(true);
      console.log('✅ MQTT global connecté');
      client.subscribe('robot/command/#');
      client.subscribe('robot/response/#');
    });

    client.on('message', (topic, message) => {
      const payload = message.toString().trim();
      console.log(`MQTT reçu | Topic: ${topic} | Message: ${payload}`);

      setMessages(prev => ({
        ...prev,
        [topic]: payload,
      }));

    });

    client.on('error', (err) => {
      console.error('Erreur MQTT global:', err);
    });

    client.on('close', () => {
      setConnected(false);
      console.log('MQTT global déconnecté');
    });

    return () => {
      client.end();
      setConnected(false);
    };
  }, []);

  const publish = (topic, message) => {
    if (clientRef.current && clientRef.current.connected) {
      clientRef.current.publish(topic, message, {}, (err) => {
        if (err) console.error('Erreur publish MQTT:', err);
        else console.log(`Publié MQTT: ${topic} => ${message}`);
      });
    } else {
      console.warn('MQTT non connecté, impossible de publier');
    }
  };

  return (
    <MqttContext.Provider value={{ connected, messages, publish }}>
      {children}
    </MqttContext.Provider>
  );
}

export function useMqtt() {
  return useContext(MqttContext);
}
