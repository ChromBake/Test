import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useData, useColors, parseItem } from '../api.js';
import Head from '../components/Head.jsx';
import Wait from '../components/Wait.jsx';
import ItemCard from '../components/ItemCard.jsx';

// Vêtements ajoutés par toi ou marqués « Ce vêtement est à moi » dans la fiche
export default function MyItems() {
  const nav = useNavigate(), me = useData('me'), s = useData('items.list'), col = useColors();
  return (
    <>
      <Head title="Mes vêtements" back />
      <Wait s={me}>{(u) => (
        <Wait s={s}>{(rows) => {
          const f = rows.map(parseItem).filter((i) => i.proprio === u.id);
          return (
            <>
              <p className="muted">{f.length} vêtement(s). Pour en réclamer un : sa fiche &gt; Plus… &gt; Modifier la fiche &gt; « Ce vêtement est à moi ».</p>
              <div className="grid">{f.map((i) => <ItemCard key={i.id} it={i} col={col} onClick={() => nav('/item/' + i.id)} />)}</div>
            </>
          );
        }}</Wait>
      )}</Wait>
    </>
  );
}
