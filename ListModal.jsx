import React, { useState } from 'react';
import { call, bust, useData, csv } from '../api.js';
import Wait from './Wait.jsx';

export default function ListModal({ itemId, onClose }) {
  const s = useData('lists.list');
  const [nom, setNom] = useState(''), [err, setErr] = useState('');
  const run = async (a, p) => { try { await call(a, p); bust(); setErr(''); await s.reload(); } catch (e) { setErr(e.message); } };
  return (
    <>
      <div className="ov" onClick={onClose} />
      <div className="mod">
        {err && <div className="err">{err}</div>}
        <Wait s={s}>{(ls) => ls.map((l) => (
          <button key={l.id} className="opt" onClick={() => run('lists.toggle', { listId: l.id, itemId })}>{csv(l.item_ids).includes(itemId) ? '✓ ' : '○ '}{l.nom}</button>
        ))}</Wait>
        <div className="arow"><input type="text" placeholder="Nouvelle liste…" value={nom} onChange={(e) => setNom(e.target.value)} /><button className="link" onClick={() => { if (nom.trim()) { run('lists.create', { nom: nom.trim() }); setNom(''); } }}>Créer</button></div>
        <div className="mf"><button className="link" onClick={onClose}>Fermer</button></div>
      </div>
    </>
  );
}
