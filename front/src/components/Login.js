import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Login() {
  const navigate = useNavigate();
  const [data, setData] = useState({ email: "", password: "" });
  const [isRobotVerified, setIsRobotVerified] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!isRobotVerified) {
      setError("Veuillez confirmer que vous n'êtes pas un robot.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      if (data.email === "admin@gmail.com" && data.password === "12345678900") {
        localStorage.setItem("userRole", "admin");
        localStorage.setItem("userId", "admin");
        navigate("/admin");
        return;
      }

      const res = await axios.post("http://localhost:5000/api/auth/login", data);
      const user = res.data.user;

      if (!user) {
        setError("Email ou mot de passe incorrect");
        return;
      }

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("userRole", user.role);

      if (user.role === "ETUDIANT") {
        localStorage.setItem("etudiant", user._id);
        navigate("/etudiant");
      } else if (user.role === "ADMIN") {
        localStorage.setItem("userId", user._id);
        navigate("/admin");
      } 
      else if (user.role.toUpperCase() === "ENCADRANT") {
      localStorage.setItem("encadrant", user._id);
      navigate("/encadrant");}
      else {
        setError("Rôle inconnu");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };return (
    <div
      className="container-fluid d-flex align-items-center vh-100"
      style={{
        // Utilise l'image fournie dans l'exemple original
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url('/login.jpeg')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        paddingLeft: "15%", // Décalage vers la gauche ajusté
      }}
    >
      <div
        className="card p-4 shadow-lg"
        style={{
          maxWidth: "350px", // Ajusté pour correspondre à la largeur visuelle de l'image
          width: "100%",
          borderRadius: "15px",
          // Style de la carte : très peu transparente, bords doux, comme dans l'image
          backgroundColor: "rgba(35, 35, 35, 0.6)", // Fond gris-noir légèrement transparent
          backdropFilter: "blur(5px)", // Flou léger
          boxShadow: "0 4px 15px rgba(0, 0, 0, 0.5)",
        }}
      >
        <h2
          style={{
            margin: "0 0 24px 0",
            fontSize: "24px",
            fontWeight: 600,
            color: "#FFFFFF", // Couleur blanche pour le titre
            textAlign: "left",
          }}
        >
          Se connecter
        </h2>

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: "16px" }}>
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={data.email}
              onChange={handleChange}
              required
              style={{
                width: "100%",
                padding: "12px 16px",
                border: "none",
                borderRadius: "8px",
                backgroundColor: "#F5F5F5", // Couleur de fond gris clair des inputs de l'image
              }}
            />
          </div><div style={{ marginBottom: "16px" }}>
            <input
              type="password"
              name="password"
              placeholder="Mot de passe"
              value={data.password}
              onChange={handleChange}
              required
              style={{
                width: "100%",
                padding: "12px 16px",
                border: "none",
                borderRadius: "8px",
                backgroundColor: "#F5F5F5",
              }}
            />
          </div>

          {/* SECTION VERIFICATEUR ROBOT */}
          <div 
            style={{ 
              display: "flex", 
              alignItems: "center", 
              // Style ajusté pour ressembler à l'image
              backgroundColor: "transparent", 
              padding: "0",
              marginBottom: "24px",
            }}
          >
            <input 
              type="checkbox" 
              id="robot"
              checked={isRobotVerified}
              onChange={(e) => setIsRobotVerified(e.target.checked)}
              style={{ 
                width: "18px", 
                height: "18px", 
                cursor: "pointer",
                marginRight: "10px",
                // La bordure et le fond de la checkbox sont bleus/blancs dans l'image
                accentColor: "#0c4cc2ff" 
              }}
            />
            <label htmlFor="robot" style={{ fontSize: "14px", cursor: "pointer", color: "#FFFFFF", opacity: 0.8 }}>
              Je ne suis pas un robot
            </label>
          </div>
          {/* Fin Section Robot */}
  
            <button
              type="submit"
              disabled={loading || !isRobotVerified}
              style={{
                width: "100%",
                padding: "12px",
                // Couleur du bouton brun/or de l'image :
                backgroundColor: "#9A6528", 
                color: "white",
                border: "none",
                borderRadius: "8px",
                fontSize: "16px",
                fontWeight: 600,
                cursor: (loading || !isRobotVerified) ? "not-allowed" : "pointer",
                transition: "background-color 0.3s",
                opacity: (loading || !isRobotVerified) ? 0.7 : 1,
              }}
            >
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </form>

        {error && (
          <p style={{ color: "#ff4d4d", marginTop: "16px", fontSize: "14px", textAlign: "center", fontWeight: "bold" }}>
            {error}
          </p>
        )}
      </div>
    </div>
  );
}