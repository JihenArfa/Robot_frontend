import React, { useState, useEffect, useRef } from "react";
import mqtt from "mqtt";

function App() {
  const [messages, setMessages] = useState([]);
  const [commande, setCommande] = useState("");
  const clientRef = useRef(null);

  useEffect(() => {
    const client = mqtt.connect("wss://broker.emqx.io:8084/mqtt")


    client.on("connect", () => {
      console.log("Connecté au broker MQTT");
      client.subscribe("robot/command", (err) => {
        if (!err) console.log("Abonné au topic robot/#");
      });
    });

    client.on("message", (topic, payload) => {
      const now = new Date().toLocaleTimeString();
      setMessages((prev) => {
        const newMessages = [
          ...prev,
          { topic, message: payload.toString(), time: now },
        ];
        return newMessages.length > 50 ? newMessages.slice(-50) : newMessages;
      });
    });

    clientRef.current = client;

    return () => {
      if (client) client.end();
    };
  }, []);

  const envoyerCommande = async () => {
    if (!commande.trim()) return alert("Écris une commande !");
    try {
      const response = await fetch("http://localhost:8080/api/robot/commande", {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: `"${commande.trim()}"`, // envoie le string avec guillemets
      });
      const data = await response.text();
      alert(data);
      setCommande("");
    } catch (error) {
      alert("Erreur : " + error.message);
    }
  };

  return (
    <div style={{ padding: 20, fontFamily: "Arial, sans-serif" }}>
      <h1>Contrôle Robot avec MQTT</h1>

      <div style={{ marginBottom: 20 }}>
        <input
          type="text"
          placeholder="Écris une commande (ex: avancer)"
          value={commande}
          onChange={(e) => setCommande(e.target.value)}
          style={{ padding: 8, width: "300px", marginRight: 8 }}
        />
        <button onClick={envoyerCommande} style={{ padding: "8px 16px" }}>
          Envoyer commande
        </button>
      </div>

      <h2>Messages MQTT reçus (dernier 50)</h2>
      <ul
        style={{
          maxHeight: 300,
          overflowY: "auto",
          padding: 10,
          border: "1px solid #ccc",
        }}
      >
        {messages.map((m, i) => (
          <li
            key={i}
            style={{
              color: m.topic === "robot/command" ? "blue" : "black",
              fontWeight: m.topic === "robot/command" ? "bold" : "normal",
              marginBottom: 4,
            }}
          >
            [{m.time}] <strong>{m.topic}</strong>: {m.message}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
