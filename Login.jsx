import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { call, setToken, bust } from '../api.js';

export default function Login() {
  const nav = useNavigate();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ email: '', password: '', nom: '', code: '' });
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function go(e) {
    e.preventDefault(); setBusy(true); setErr('');
    try { const d = await call(mode, f); setToken(d.token); bust(); nav('/'); }
    catch (x) { setErr(x.message); }
    setBusy(false);
  }
  return (
    <>
      <header><h1>Ma garde-robe</h1></header>
      <form onSubmit={go}>
        {mode === 'register' && <input className="in" placeholder="Prénom / pseudo" value={f.nom} onChange={set('nom')} />}
        <input className="in" type="email" placeholder="Email" autoComplete="email" value={f.email} onChange={set('email')} required />
        <input className="in" type="password" placeholder="Mot de passe (8 caractères min.)" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={f.password} onChange={set('password')} required />
        {mode === 'register' && <input className="in" placeholder="Code d’invitation" value={f.code} onChange={set('code')} required />}
        {err && <div className="err">{err}</div>}
        <button className="btn" disabled={busy}>{busy ? '…' : mode === 'login' ? 'Se connecter' : 'Créer mon profil'}</button>
      </form>
      <p className="center"><button className="link" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErr(''); }}>{mode === 'login' ? 'Créer un profil' : 'J’ai déjà un profil'}</button></p>
      <p className="center"><button className="link" onClick={() => nav('/diag')}>Diagnostic</button></p>
    </>
  );
}
