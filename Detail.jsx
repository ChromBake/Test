import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { call, bust, useData, useColors, parseItem, STATUTS, eur } from '../api.js';
import Head from '../components/Head.jsx';
import Wait from '../components/Wait.jsx';
import Icon from '../components/Icon.jsx';
import { tag } from '../components/Tag.jsx';
import TagsModal from '../components/TagsModal.jsx';
import EditModal from '../components/EditModal.jsx';
import ListModal from '../components/ListModal.jsx';

export default function Detail() {
  const { id } = useParams(), s = useData('items.list'), col = useColors(), me = useData('me');
  const [img, setImg] = useState(0), [m, setM] = useState(null), [more, setMore] = useState(false), [err, setErr] = useState(''), [x0, setX0] = useState(null);
  return (
    <>
      <Wait s={s}>{(rows) => {
        const it = rows.map(parseItem).find((i) => i.id === id);
        if (!it) return <div className="err">Vêtement introuvable ({id})</div>;
        const n = it.imgs.length, i = Math.min(img, Math.max(n - 1, 0));
        const save = async (ch) => {
          try { await call('items.update', { id, changes: ch }); bust(); await s.reload(); setM(null); setErr(''); }
          catch (e) { setErr(e.message); }
        };
        const swipe = (e) => { const dx = e.changedTouches[0].clientX - x0; if (n > 1 && Math.abs(dx) > 40) setImg((i + (dx < 0 ? 1 : n - 1)) % n); };
        return (
          <>
            <Head title={it.nom} back />
            <button className="status" onClick={() => setM('st')}>{it.statut} ▾</button>
            {it.etat && <p className="center muted">{it.etat} · {eur(it.prix)}{it.date_etat ? ' · ' + it.date_etat : ''}</p>}
            {err && <div className="err">{err}</div>}
            <div className={'pic' + (n ? '' : ' ph')} onTouchStart={(e) => setX0(e.touches[0].clientX)} onTouchEnd={swipe}>{n > 0 && <img src={it.imgs[i]} alt="" />}</div>
            {n > 1 ? <div className="dots">{it.imgs.map((_, k) => <button key={k} className={'dot' + (k === i ? ' on' : '')} onClick={() => setImg(k)} aria-label={'Photo ' + (k + 1)} />)}</div> : <div style={{ height: 12 }} />}
            <div className="bottom">
              <div className="tagcol"><div className="tags">{it.tags.map((t) => tag(t, col))}</div><button className="link" onClick={() => setM('tags')}>Modifier les Tags</button></div>
              <div className="dbox"><p>{it.desc || 'Pas de description'}</p><button className="link" onClick={() => setMore(true)}>Plus…</button></div>
            </div>
            <p className={'center' + (more ? ' fx' : '')}><button className="link" onClick={() => setM('list')}>Ajouter à une liste</button> · <button className="link" onClick={() => setM('edit')}>Vendu / loué ?</button></p>
            {more && (
              <div className="panel">
                <div className="muted"><Icon cat={it.categorie} /> {it.categorie} · {it.taille || '–'}</div>
                <div className="txt">{it.desc || 'Pas de description'}</div>
                <div className="ft"><button className="link" onClick={() => setM('edit')}>Modifier la fiche</button><button className="rb" onClick={() => setMore(false)} aria-label="Réduire">↓</button></div>
              </div>
            )}
            {m === 'st' && <><div className="ov" onClick={() => setM(null)} /><div className="mod">{STATUTS.map((x) => <button key={x} className="opt" onClick={() => save({ statut: x })}>{x === it.statut ? '✓ ' : ''}{x}</button>)}</div></>}
            {m === 'tags' && <TagsModal current={it.tags} onClose={() => setM(null)} onOk={(t) => save({ tags: t.join(',') })} />}
            {m === 'edit' && <EditModal it={it} meId={me.data?.id} onClose={() => setM(null)} onSave={save} />}
            {m === 'list' && <ListModal itemId={id} onClose={() => setM(null)} />}
          </>
        );
      }}</Wait>
    </>
  );
}
