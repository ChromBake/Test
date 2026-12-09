import React, { useState } from 'react';
import { call, shrink, imgUrl } from '../api.js';
import { CATS } from './Icon.jsx';

export default function EditModal({ it, meId, onSave, onClose }) {
  const [f, setF] = useState({ nom: it.nom, desc: it.desc, categorie: it.categorie, taille: it.taille, ids: it.ids, etat: it.etat || '', prix: it.prix || '', date: it.date_etat || '', mine: it.proprio === meId });
  const other = it.proprio && it.proprio !== meId;
  const [busy, setBusy] = useState(false), [err, setErr] = useState(''), [link, setLink] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function addPhotos(e) {
    setBusy(true); setErr('');
    try {
      const ids = [];
      for (const file of e.target.files) { const r = await call('upload', await shrink(file)); ids.push(r.id); }
      setF((x) => ({ ...x, ids: [...x.ids, ...ids] }));
    } catch (x) { setErr(x.message); }
    setBusy(false);
  }
  const addLink = () => {
    const m = link.match(/\/d\/([^/?]+)/), id = m ? m[1] : link.trim();
    if (id) setF({ ...f, ids: [...f.ids, id] }); setLink('');
  };

  return (
    <>
      <div className="ov" onClick={onClose} />
      <div className="mod">
        {err && <div className="err">{err}</div>}
        <label>Nom</label><input type="text" value={f.nom} onChange={set('nom')} />
        <label>Catégorie</label><select value={f.categorie} onChange={set('categorie')}>{Object.keys(CATS).map((c) => <option key={c}>{c}</option>)}</select>
        <label>Taille</label><input type="text" value={f.taille} onChange={set('taille')} />
        <label>Description</label><textarea value={f.desc} onChange={set('desc')} />
        <label>Vente / location</label>
        <select value={f.etat} onChange={(e) => setF({ ...f, etat: e.target.value, date: f.date || new Date().toISOString().slice(0, 10) })}><option value="">Disponible</option><option>Vendu</option><option>Loué</option></select>
        {f.etat && <div className="arow"><input type="text" inputMode="decimal" placeholder="Montant (€)" value={f.prix} onChange={set('prix')} /><input type="date" value={f.date} onChange={set('date')} /></div>}
        <label><input type="checkbox" checked={f.mine} disabled={other} onChange={(e) => setF({ ...f, mine: e.target.checked })} style={{ width: 'auto' }} /> Ce vêtement est à moi{other ? ' (appartient à un autre profil)' : ''}</label>
        <label>Photos (la première sert de couverture)</label>
        <div className="thumbs">{f.ids.map((id, i) => <div className="th" key={id + i}><img src={imgUrl(id)} alt="" /><button onClick={() => setF({ ...f, ids: f.ids.filter((_, k) => k !== i) })}>✕</button></div>)}</div>
        <label className="file link">{busy ? 'Envoi vers Drive…' : '＋ Ajouter des photos'}<input type="file" accept="image/*" multiple hidden disabled={busy} onChange={addPhotos} /></label>
        <label>…ou lien / ID Google Drive</label>
        <div className="arow"><input type="text" value={link} onChange={(e) => setLink(e.target.value)} /><button className="link" onClick={addLink}>Ajouter</button></div>
        <div className="mf">
          <button className="link" disabled={busy} onClick={() => onSave({ nom: f.nom || 'Sans nom', desc: f.desc, categorie: f.categorie, taille: f.taille, image_ids: f.ids.join(','), etat: f.etat, prix: f.etat ? String(f.prix).replace(',', '.') : '', date_etat: f.etat ? f.date : '', ...(f.mine !== (it.proprio === meId) ? { proprio: f.mine ? meId : '' } : {}) })}>Enregistrer</button>
          <button className="link" onClick={onClose}>Annuler</button>
        </div>
      </div>
    </>
  );
}
