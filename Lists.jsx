import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { call, bust, useData, csv } from '../api.js';
import Head from '../components/Head.jsx';
import Wait from '../components/Wait.jsx';

export default function Lists() {
  const nav = useNavigate(), s = useData('lists.list');
  const [n, setN] = useState(''), [err, setErr] = useState('');
  async function create(e) {
    e.preventDefault(); if (!n.trim()) return;
    try { await call('lists.create', { nom: n.trim() }); bust(); setN(''); s.reload(); } catch (x) { setErr(x.message); }
  }
  return (
    <>
      <Head title="Mes listes" />
      <form className="arow" onSubmit={create}><input className="in" placeholder="Nouvelle liste…" value={n} onChange={(e) => setN(e.target.value)} /><button className="link">Créer</button></form>
      {err && <div className="err">{err}</div>}
      <Wait s={s}>{(ls) => ls.length ? ls.map((l) => <div key={l.id} className="lrow" onClick={() => nav('/liste/' + l.id)}><b>{l.nom}</b><span className="muted">{csv(l.item_ids).length} vêtement(s)</span></div>) : <p className="muted">Aucune liste. Crée-en une ci-dessus, puis ajoute des vêtements depuis leur fiche.</p>}</Wait>
    </>
  );
}
