import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { call, bust, useData, useColors, parseItem, STATUTS } from '../api.js';
import Head from '../components/Head.jsx';
import Wait from '../components/Wait.jsx';
import ItemCard from '../components/ItemCard.jsx';

export default function Wardrobe() {
  const nav = useNavigate(), s = useData('items.list'), col = useColors();
  const [st, setSt] = useState('À Vendre'), [err, setErr] = useState('');
  async function add() {
    try {
      const it = await call('items.add', { item: { nom: 'Nouveau vêtement', statut: st, categorie: 'Haut', taille: '', tags: '', desc: '', image_ids: '' } });
      bust(); nav('/item/' + it.id);
    } catch (e) { setErr(e.message); }
  }
  return (
    <>
      <Head title="Mon armoire" />
      <nav className="tabs">{STATUTS.map((x) => <button key={x} className={'tab' + (x === st ? ' on' : '')} onClick={() => setSt(x)}>{x}</button>)}</nav>
      {err && <div className="err">{err}</div>}
      <Wait s={s}>{(rows) => {
        const f = rows.map(parseItem).filter((i) => i.statut === st);
        return <div className="grid">{f.map((i) => <ItemCard key={i.id} it={i} col={col} onClick={() => nav('/item/' + i.id)} />)}{!f.length && <p className="muted">Rien dans « {st} ».</p>}</div>;
      }}</Wait>
      <button className="fab" onClick={add}>+ Ajouter</button>
    </>
  );
}
