import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { call, bust, setToken, useData, useColors, fg, parseItem, eur } from '../api.js';
import Head from '../components/Head.jsx';
import Wait from '../components/Wait.jsx';

export default function Profile() {
  const nav = useNavigate(), me = useData('me'), tg = useData('tags.list'), col = useColors(), items = useData('items.list');
  const [err, setErr] = useState('');
  async function toggle(t, fav) {
    try { await call('me.fav', { tags: fav.includes(t) ? fav.filter((x) => x !== t) : [...fav, t] }); bust(); me.reload(); } catch (e) { setErr(e.message); }
  }
  return (
    <>
      <Head title="Mon profil" />
      <Wait s={me}>{(u) => (
        <>
          <p><b>{u.nom}</b><br /><span className="muted">{u.email}</span></p>
          <button className="btn" onClick={() => nav('/listes')}>📑 Mes listes</button>
          <button className="btn" onClick={() => nav('/mes-vetements')}>👗 Mes vêtements</button>
          <button className="btn" onClick={() => nav('/ventes')}>💶 Mes ventes{items.data ? ' · ' + eur(items.data.map(parseItem).filter((i) => i.proprio === u.id && i.etat).reduce((a, i) => a + i.prix, 0)) : ''}</button>
          <h3>★ Tags favoris</h3>
          {err && <div className="err">{err}</div>}
          <Wait s={tg}>{(T) => T.map((t) => (
            <div className="rowb" key={t.tag}>
              <button className="star" onClick={() => toggle(t.tag, u.fav_tags)} aria-label="Favori">{u.fav_tags.includes(t.tag) ? '★' : '☆'}</button>
              <span className="tag" style={{ background: col(t.tag), color: fg(col(t.tag)) }}>{t.tag}</span>
            </div>
          ))}</Wait>
          <p className="center"><button className="link" onClick={() => nav('/diag')}>Diagnostic</button></p>
          <button className="btn" onClick={() => { setToken(null); bust(); nav('/login'); }}>Se déconnecter</button>
        </>
      )}</Wait>
    </>
  );
}
