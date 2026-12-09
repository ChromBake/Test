import React from 'react';
import Icon from './Icon.jsx';
import { tag } from './Tag.jsx';

export default function ItemCard({ it, col, onClick }) {
  return (
    <button className="card" onClick={onClick}>
      <div className={'pic sm' + (it.imgs[0] ? '' : ' ph')}>{it.imgs[0] && <img src={it.imgs[0]} alt="" />}</div>
      <b>{it.nom}</b>
      <span className="muted"><Icon cat={it.categorie} /> {it.categorie} · {it.taille}{it.etat && <span className="badge">{it.etat}</span>}</span>
      <div className="tags">{it.tags.slice(0, 3).map((t) => tag(t, col, 's'))}</div>
    </button>
  );
}
