import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { call, bust, useData, useColors, parseItem, csv } from '../api.js';
import Head from '../components/Head.jsx';
import Wait from '../components/Wait.jsx';
import ItemCard from '../components/ItemCard.jsx';

export default function ListView() {
  const { id } = useParams(), nav = useNavigate(), ls = useData('lists.list'), items = useData('items.list'), col = useColors();
  const [err, setErr] = useState('');
  const run = async (a, p, after) => { try { await call(a, p); bust(); after ? after() : await ls.reload(); } catch (e) { setErr(e.message); } };
  return (
    <Wait s={ls}>{(all) => {
      const l = all.find((x) => x.id === id);
      if (!l) return <div className="err">Liste introuvable</div>;
      const ids = csv(l.item_ids);
      return (
        <>
          <Head title={l.nom} back />
          {err && <div className="err">{err}</div>}
          <Wait s={items}>{(rows) => {
            const f = rows.map(parseItem).filter((i) => ids.includes(i.id));
            return <div className="grid">{f.map((i) => (
              <div key={i.id}><ItemCard it={i} col={col} onClick={() => nav('/item/' + i.id)} /><button className="link" onClick={() => run('lists.toggle', { listId: id, itemId: i.id })}>Retirer</button></div>
            ))}{!f.length && <p className="muted">Liste vide : ajoute des vêtements depuis leur fiche (« Ajouter à une liste »).</p>}</div>;
          }}</Wait>
          <p className="center"><button className="link" onClick={() => confirm('Supprimer cette liste ?') && run('lists.delete', { listId: id }, () => nav('/listes'))}>Supprimer la liste</button></p>
        </>
      );
    }}</Wait>
  );
}
