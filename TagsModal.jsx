import React, { useState } from 'react';
import { call, bust, useData, fg } from '../api.js';

export default function TagsModal({ current, onOk, onClose }) {
  const tg = useData('tags.list'), me = useData('me');
  const [d, setD] = useState(current), [adv, setAdv] = useState(false);
  const [nt, setNt] = useState(''), [nc, setNc] = useState('#ffd0e8'), [err, setErr] = useState('');
  const T = tg.data || [], fav = me.data?.fav_tags || [];
  const col = (n) => T.find((t) => t.tag === n)?.couleur || '#e6e6e6';
  const tog = (n) => setD((x) => (x.includes(n) ? x.filter((y) => y !== n) : [...x, n]));
  const run = async (a, p) => { try { await call(a, p); bust(); await Promise.all([tg.reload(), me.reload()]); setErr(''); } catch (e) { setErr(e.message); } };
  const B = (n) => <button key={n} className={'tag' + (d.includes(n) ? ' on' : '')} style={{ background: col(n), color: fg(col(n)) }} onClick={() => tog(n)}>{n}</button>;
  const column = (g) => T.filter((t) => +t.groupe === g).map((t) => <React.Fragment key={t.tag}>{t.tag === 'Unisex' && <i className="sp" />}{B(t.tag)}</React.Fragment>);
  const favs = fav.filter((n) => T.some((t) => t.tag === n));

  return (
    <>
      <div className="ov" onClick={onClose} />
      <div className="tmod">
        {err && <div className="err">{err}</div>}
        {adv ? (
          <div className="adv">
            {T.map((t) => (
              <div className="arow" key={t.tag}>
                {B(t.tag)}
                <input type="color" defaultValue={t.couleur} aria-label={'Couleur de ' + t.tag} onBlur={(e) => e.target.value !== t.couleur && run('tags.color', { tag: t.tag, couleur: e.target.value })} />
                <button className="star" onClick={() => run('me.fav', { tags: fav.includes(t.tag) ? fav.filter((x) => x !== t.tag) : [...fav, t.tag] })}>{fav.includes(t.tag) ? '★' : '☆'}</button>
                {+t.groupe === 3 && <button className="link" onClick={() => run('tags.delete', { tag: t.tag })}>Supprimer</button>}
              </div>
            ))}
            <div className="arow"><input type="text" placeholder="Nouveau tag…" value={nt} onChange={(e) => setNt(e.target.value)} /><input type="color" value={nc} onChange={(e) => setNc(e.target.value)} /><button className="link" onClick={() => { run('tags.add', { tag: nt, couleur: nc }); setNt(''); }}>Créer</button></div>
          </div>
        ) : (
          <div className="cols">
            <div>{favs.length > 0 && <><span style={{ fontSize: '.8rem' }}>★ Favoris</span>{favs.map(B)}<i className="sp" /></>}{column(1)}</div>
            <div>{column(2)}</div>
            <div>{column(3)}<button className="tag plus" onClick={() => setAdv(true)}>+ Nouveau</button></div>
          </div>
        )}
        <div className="mf">
          <button className="link" onClick={() => onOk(d)}>Confirmer les tags</button>
          <button className="link" onClick={() => setAdv(!adv)}>{adv ? '‹ Retour' : 'Tags avancés'}</button>
        </div>
      </div>
    </>
  );
}
