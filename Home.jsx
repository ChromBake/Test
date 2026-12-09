import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData, useColors, parseItem, shuffle } from '../api.js';
import Head from '../components/Head.jsx';
import Wait from '../components/Wait.jsx';
import Icon from '../components/Icon.jsx';
import { tag } from '../components/Tag.jsx';

// Accueil : vêtements dans un ordre aléatoire, à faire défiler. 🔀 remélange, ★ ne garde que tes tags favoris.
export default function Home() {
  const nav = useNavigate(), s = useData('items.list'), me = useData('me'), col = useColors();
  const [seed, setSeed] = useState(0), [fo, setFo] = useState(false);
  const fav = me.data?.fav_tags || [];
  const list = useMemo(() => {
    let a = (s.data || []).map(parseItem).filter((i) => i.etat !== 'Vendu');
    if (fo) a = a.filter((i) => i.tags.some((t) => fav.includes(t)));
    return shuffle(a);
  }, [s.data, me.data, seed, fo]); // eslint-disable-line
  return (
    <>
      <Head title="Découvrir" gear />
      <nav className="tabs">
        <button className={'tab' + (!fo ? ' on' : '')} onClick={() => setFo(false)}>Au hasard</button>
        <button className={'tab' + (fo ? ' on' : '')} onClick={() => setFo(true)}>★ Mes tags</button>
        <button className="tab" onClick={() => setSeed(seed + 1)} aria-label="Mélanger">🔀</button>
      </nav>
      <Wait s={s}>{() => list.length === 0 ? <p className="muted">{fo ? 'Aucun vêtement avec tes tags favoris (Profil > tags favoris).' : 'Aucun vêtement pour l’instant : ajoute-en dans Armoire.'}</p> : (
        <div className="feed">{list.map((i) => (
          <div key={i.id}>
            <div className={'pic' + (i.imgs[0] ? '' : ' ph')} onClick={() => nav('/item/' + i.id)}>{i.imgs[0] && <img src={i.imgs[0]} alt="" />}</div>
            <b>{i.nom}</b>
            <span className="muted"><Icon cat={i.categorie} /> {i.categorie} · {i.statut}{i.etat && <span className="badge">{i.etat}</span>}</span>
            <div className="tags">{i.tags.map((t) => tag(t, col, 's'))}</div>
          </div>
        ))}</div>
      )}</Wait>
    </>
  );
}
