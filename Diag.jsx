import React, { useState } from 'react';
import { call, API_URL, getToken } from '../api.js';

// Teste chaque brique de l’API une par une : le premier ✗ indique où chercher.
const TESTS = [
  ['ping', 'Apps Script joignable + onglets présents'],
  ['me', 'Session valide (connexion)'],
  ['items.list', 'Onglet Items'],
  ['tags.list', 'Onglet Config (tags)'],
  ['lists.list', 'Onglet Lists'],
];
export default function Diag() {
  const [r, setR] = useState({});
  async function run() {
    setR({});
    for (const [a] of TESTS) {
      if (a !== 'ping' && !getToken()) { setR((x) => ({ ...x, [a]: { ok: false, m: 'non connecté' } })); continue; }
      try { const d = await call(a); setR((x) => ({ ...x, [a]: { ok: true, m: a === 'ping' ? d.sheets.join(' · ') : Array.isArray(d) ? d.length + ' ligne(s)' : 'ok' } })); }
      catch (e) { setR((x) => ({ ...x, [a]: { ok: false, m: e.message } })); }
    }
  }
  return (
    <>
      <header><h1>Diagnostic</h1></header>
      <p className="muted">API : {API_URL || 'VITE_API_URL manquant (.env)'}</p>
      <button className="btn" onClick={run}>Lancer les tests</button>
      {TESTS.map(([a, label]) => (
        <p key={a}>{r[a] ? (r[a].ok ? '✅' : '❌') : '⚪'} <b>{label}</b><br /><span className="muted">{r[a]?.m}</span></p>
      ))}
      <p className="center"><button className="link" onClick={() => history.back()}>Retour</button></p>
    </>
  );
}
