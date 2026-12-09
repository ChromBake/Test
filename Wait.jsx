import React from 'react';

// Affiche chargement / erreur locale ; children reçoit les données : <Wait s={useData(...)}>{(d) => ...}</Wait>
export default function Wait({ s, children }) {
  if (s.err) return <div className="err"><b>Erreur de chargement</b><pre>{s.err}</pre><button className="link" onClick={s.reload}>Réessayer</button></div>;
  if (s.loading && !s.data) return <p className="muted">Chargement…</p>;
  return children(s.data);
}
