import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useData, parseItem, eur } from '../api.js';
import Head from '../components/Head.jsx';
import Wait from '../components/Wait.jsx';

// Ventes et locations de TES vêtements, par date, avec le cumul au fur et à mesure
export default function Sales() {
  const nav = useNavigate(), me = useData('me'), s = useData('items.list');
  return (
    <>
      <Head title="Mes ventes" back />
      <Wait s={me}>{(u) => (
        <Wait s={s}>{(rows) => {
          const f = rows.map(parseItem).filter((i) => i.proprio === u.id && i.etat).sort((a, b) => String(a.date_etat).localeCompare(String(b.date_etat)));
          let cum = 0;
          const sum = (e) => f.filter((i) => i.etat === e).reduce((a, i) => a + i.prix, 0);
          const lines = f.map((i) => { cum += i.prix; return { i, cum }; });
          return (
            <>
              <div className="sum"><span className="muted">Total encaissé</span><big>{eur(cum)}</big><span className="muted">Ventes {eur(sum('Vendu'))} · Locations {eur(sum('Loué'))}</span></div>
              {lines.map(({ i, cum }) => (
                <div key={i.id} className="lrow" onClick={() => nav('/item/' + i.id)}>
                  <div><b>{i.nom}</b><br /><span className="muted">{i.etat} · {i.date_etat || 'sans date'}</span></div>
                  <div className="r"><b>+ {eur(i.prix)}</b><br /><span className="muted">cumul {eur(cum)}</span></div>
                </div>
              ))}
              {!f.length && <p className="muted">Rien pour l’instant. Dans une fiche : « Vendu / loué ? » pour enregistrer une vente et son montant.</p>}
            </>
          );
        }}</Wait>
      )}</Wait>
    </>
  );
}
