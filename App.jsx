import React from 'react';
import { Routes, Route, Navigate, NavLink, useLocation } from 'react-router-dom';
import { getToken } from './api.js';
import Login from './screens/Login.jsx';
import Home from './screens/Home.jsx';
import Wardrobe from './screens/Wardrobe.jsx';
import Detail from './screens/Detail.jsx';
import Lists from './screens/Lists.jsx';
import ListView from './screens/ListView.jsx';
import Profile from './screens/Profile.jsx';
import MyItems from './screens/MyItems.jsx';
import Sales from './screens/Sales.jsx';
import Diag from './screens/Diag.jsx';

// Chaque écran est isolé : si l’un plante, le message nomme l’écran et le reste de l’appli continue.
class Boundary extends React.Component {
  state = { e: null };
  static getDerivedStateFromError(e) { return { e }; }
  render() {
    return this.state.e
      ? <div className="err"><b>Erreur dans l’écran « {this.props.name} »</b><pre>{String(this.state.e.message)}</pre></div>
      : this.props.children;
  }
}
const Guard = ({ name, children }) =>
  getToken() ? <Boundary name={name}>{children}</Boundary> : <Navigate to="/login" replace />;

export default function App() {
  const { pathname } = useLocation();
  const logged = !!getToken() && pathname !== '/login';
  return (
    <div className="app" key={pathname.split('/')[1]}>
      <Routes>
        <Route path="/login" element={<Boundary name="Connexion"><Login /></Boundary>} />
        <Route path="/diag" element={<Boundary name="Diagnostic"><Diag /></Boundary>} />
        <Route path="/" element={<Guard name="Accueil"><Home /></Guard>} />
        <Route path="/armoire" element={<Guard name="Armoire"><Wardrobe /></Guard>} />
        <Route path="/item/:id" element={<Guard name="Fiche vêtement"><Detail /></Guard>} />
        <Route path="/listes" element={<Guard name="Listes"><Lists /></Guard>} />
        <Route path="/liste/:id" element={<Guard name="Liste"><ListView /></Guard>} />
        <Route path="/mes-vetements" element={<Guard name="Mes vêtements"><MyItems /></Guard>} />
        <Route path="/ventes" element={<Guard name="Mes ventes"><Sales /></Guard>} />
        <Route path="/profil" element={<Guard name="Profil"><Profile /></Guard>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      {logged && (
        <nav className="nav">
          <NavLink to="/" end>🎲 Accueil</NavLink>
          <NavLink to="/armoire">👗 Armoire</NavLink>
          <NavLink to="/listes">📑 Listes</NavLink>
          <NavLink to="/profil">👤 Profil</NavLink>
        </nav>
      )}
    </div>
  );
}
