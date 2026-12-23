import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  Navigate,
  useLocation,
} from "react-router-dom";
import { Navbar, Nav } from "react-bootstrap";

import Login from "./components/Login";

// Étudiant
import DashboardEtudiant from "./components/Etudiant/DashboardEtudiant";

import StatutSujet from "./components/Etudiant/StatutSujet";
import ReunionsSuivi from "./components/Etudiant/ReunionsSuivi";
import MonSoutenance from "./components/Etudiant/MonSoutenance";
import ProposerSujet from "./components/Etudiant/ProposerSujet";


// Admin
import DashboardAdmin from "./components/Admin/DashboardAdmin";
import ListePropositions from "./components/Admin/ListePropositions";
import AffectationEncadrant from "./components/Admin/AffectationEncadrant";

import PlanificationSoutenance from "./components/Admin/PlanificationSoutenance";
import ListeSoutenances from "./components/Admin/ListeSoutenances";
import Users from "./components/Admin/users";

// Encadrant
import DehashE from "./components/Encadrant/DehashE";
import CreerReunion from "./components/Encadrant/CreerReunion";
import MesReunions from "./components/Encadrant/MesReunions";
import MesSoutenances from "./components/Encadrant/MesSoutenances";


import "./App.css";

/* 🔐 Route protégée */
function PrivateRoute({ children, role }) {
  const userRole = localStorage.getItem("userRole");
  return !userRole || userRole !== role ? (
    <Navigate to="/" replace />
  ) : (
    children
  );
}

/* 📚 Sidebar */
function Sidebar({ role }) {
  const location = useLocation();

  const adminMenu = [
    { to: "/admin", icon: "bi-house-door", label: "Tableau de bord" },
    { to: "/admin/users", icon: "bi-people", label: "Gestion des utilisateurs" },
    { to: "/admin/propositions", icon: "bi-list-ul", label: "Propositions de sujets" },
    { to: "/admin/affectation", icon: "bi-person-badge", label: "Affectation d'encadrants" },
    
    { to: "/admin/PlanificationSoutenance", icon: "bi-check-circle", label: "Planification Soutenance" },
     { to: "/admin/ListeSoutenances", icon: "bi-check-circle", label: "Liste de Soutenances" },
  ];

  const etudiantMenu = [
    { to: "/etudiant", icon: "bi-house-door", label: "Tableau de bord" },
    { to: "/etudiant/statut", icon: "bi-list-check", label: "Mon projet / Statut" },
    { to: "/etudiant/ReunionsSuivi", icon: "bi-list-check", label: " Reunions" },
    { to: "/etudiant/MonSoutenance", icon: "bi-list-check", label: " Mon Soutenance" },
    { to: "/etudiant/ProposerSujet", icon: "bi-list-check", label: " Proposer Sujet" },
  ];

  const encadrantMenu = [
    { to: "/encadrant", icon: "bi-house-door", label: "Tableau de bord" },
    { to: "/encadrant/MesReunions", icon: "bi-calendar-check", label: "Mes Reunions" },
    { to: "/encadrant/CreerReunion", icon: "bi-check-circle", label: "ajout reunion" },
    { to: "/encadrant/Messoutenances", icon: "bi-check-circle", label: "Mes Soutenances" },
  ];

  const menu =
    role === "ADMIN"
      ? adminMenu
      : role === "ENCADRANT"
        ? encadrantMenu
        : etudiantMenu;

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <i className="bi bi-mortarboard-fill fs-3" style={{ color: '#9A6528' }}></i>
        <span>Graduation</span>
      </div>

      <Nav className="flex-column">
        {menu.map((item) => (
          <Nav.Link
            key={item.to}
            as={Link}
            to={item.to}
            className={location.pathname === item.to ? 'active' : ''}
          >
            <i className={`bi ${item.icon} me-2`}></i>
            <span>{item.label}</span>
          </Nav.Link>
        ))}
      </Nav>
    </aside>
  );
}

/* 🧠 Contenu principal */
function AppContent() {
  const location = useLocation();
  const userRole = localStorage.getItem("userRole");
  const isAuthPage = location.pathname === "/";

  const logout = () => {
    localStorage.clear();
    window.location.replace("/");
  };

  return <>
    {/* 🔝 Navbar pour tous les utilisateurs connectés */}
    {userRole && !isAuthPage && (
      <Navbar bg="dark" variant="dark" className="px-3">
        <Navbar.Brand className="text-white">Graduation</Navbar.Brand>
        <Nav className="ms-auto">
          <Nav.Link onClick={logout}>
            <i className="bi bi-box-arrow-right me-1" style={{ color: '#9A6528' }}></i>
            Déconnexion
          </Nav.Link>
        </Nav>
      </Navbar>
    )}

    {/* 🔐 Pages */}
    {isAuthPage ? (
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    ) : (
      <div className="app-layout">
        <Sidebar role={userRole} />

        <main className="content">
          <Routes>
            {/* Etudiant */}
            <Route
              path="/etudiant"
              element={
                <PrivateRoute role="ETUDIANT">
                  <DashboardEtudiant />
                </PrivateRoute>
              }
            />
            <Route
              path="/etudiant/ProposerSujet"
              element={
                <PrivateRoute role="ETUDIANT">
                  <ProposerSujet />
                </PrivateRoute>
              }
            />
            <Route
              path="/etudiant/statut"
              element={
                <PrivateRoute role="ETUDIANT">
                  <StatutSujet />
                </PrivateRoute>
              }
            />
             <Route
              path="/etudiant/ReunionsSuivi"
              element={
                <PrivateRoute role="ETUDIANT">
                  <ReunionsSuivi />
                </PrivateRoute>
              }
            />
            <Route
              path="/etudiant/MonSoutenance"
              element={
                <PrivateRoute role="ETUDIANT">
                  <MonSoutenance />
                </PrivateRoute>
              }
            />

            {/* Admin */}
            <Route
              path="/admin"
              element={
                <PrivateRoute role="ADMIN">
                  <DashboardAdmin />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <PrivateRoute role="ADMIN">
                  <Users/>
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/propositions"
              element={
                <PrivateRoute role="ADMIN">
                  <ListePropositions />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/affectation"
              element={
                <PrivateRoute role="ADMIN">
                  <AffectationEncadrant />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/ListeSoutenances"
              element={
                <PrivateRoute role="ADMIN">
                  <ListeSoutenances />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/PlanificationSoutenance"
              element={
                <PrivateRoute role="ADMIN">
                  <PlanificationSoutenance />
                </PrivateRoute>
              }
            />

            {/* Encadrant */}
            <Route
              path="/encadrant"
              element={
                <PrivateRoute role="ENCADRANT">
                  <DehashE />
                </PrivateRoute>
              }
            />
            <Route
              path="/encadrant/MesReunions"
              element={
                <PrivateRoute role="ENCADRANT">
                  < MesReunions/> {/* tu peux créer un composant séparé si tu veux */}
                </PrivateRoute>
              }
            />
            <Route
              path="/encadrant/CreerReunion"
              element={
                <PrivateRoute role="ENCADRANT">
                  <CreerReunion /> {/* idem, temporaire */}
                </PrivateRoute>
              }
            />
            <Route
              path="/encadrant/MesSoutenances"
              element={
                <PrivateRoute role="ENCADRANT">
                  <MesSoutenances />
                </PrivateRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    )}
  </>;
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
