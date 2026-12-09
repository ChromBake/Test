// ===== Garde-robe – API Apps Script (à coller dans Extensions > Apps Script) =====
const SH = {
  Items: ['id','nom','statut','categorie','taille','tags','desc','image_ids','date_ajout','proprio','etat','prix','date_etat'],
  Config: ['tag','couleur','groupe'],
  Users: ['id','email','nom','salt','hash','fav_tags','created'],
  Lists: ['id','user_id','nom','item_ids'],
  Sessions: ['token','user_id','expires']
};
const TAGS0 = [['Été','#ffb347',1],['Automne','#ff7043',1],['Hiver','#b9ffe0',1],['Printemps','#ccff9e',1],['Unisex','#ccff9e',1],['Masculin','#a59bff',1],['Féminin','#ff9f2e',1],['Majestueux','#ffc46b',2],['Simple','#a8d0e0',2],['Cute','#f8b4f8',2],['Pure','#ccff9e',2],['Mature','#ff5c8a',2],['Élégant','#ddb0f5',2],['Sexy','#c45cff',2],['Sport','#ffd63f',2],['Frais','#9be8d8',2],['Cool','#8fb8ff',2],['Dynamique','#ffe27a',2],['Splendide','#ffb0c8',2]];

// ▶ ÉTAPE 1 : lance setup() une seule fois (crée les onglets + le code d’invitation)
function setup() {
  const ss = ss_();
  Object.keys(SH).forEach(n => {
    const s = ss.getSheetByName(n) || ss.insertSheet(n);
    s.getRange('A:Z').setNumberFormat('@'); // texte brut : pas de conversion auto (dates, nombres)
    if (s.getLastRow() === 0) s.appendRow(SH[n]);
    else { // migration : ajoute à droite les colonnes manquantes (ex. proprio, etat, prix)
      const h = s.getRange(1, 1, 1, s.getLastColumn()).getValues()[0];
      SH[n].forEach(k => { if (h.indexOf(k) < 0) { h.push(k); s.getRange(1, h.length).setValue(k); } });
    }
  });
  const c = ss.getSheetByName('Config');
  if (c.getLastRow() < 2) TAGS0.forEach(t => c.appendRow(t));
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('INVITE')) p.setProperty('INVITE', 'CHANGE-MOI');
  Logger.log('OK. Code d’invitation actuel : ' + p.getProperty('INVITE'));
}
// ▶ ÉTAPE 2 : lance testBackend() pour vérifier les onglets sans passer par l’appli
function testBackend() {
  Logger.log(JSON.stringify(A.ping()));
  Logger.log(rows_('Config').length + ' tags, ' + rows_('Items').length + ' vêtements, ' + rows_('Users').length + ' comptes');
}

// ---------- outils Sheet ----------
// Sheet cible : celui auquel le script est lié, sinon celui de la propriété SHEET_ID
function ss_() {
  const a = SpreadsheetApp.getActiveSpreadsheet();
  if (a) return a;
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!id) throw new Error('Script non lié à un Sheet : ouvre Apps Script depuis le Sheet (Extensions > Apps Script) ou ajoute la propriété SHEET_ID (l’ID est dans l’URL du Sheet, entre /d/ et /edit)');
  return SpreadsheetApp.openById(id);
}
const sh_ = n => ss_().getSheetByName(n);
function rows_(n) {
  const v = sh_(n).getDataRange().getValues(), h = v[0];
  return v.slice(1).map((r, i) => { const o = { _row: i + 2 }; h.forEach((k, j) => o[k] = String(r[j])); return o; }).filter(o => o[h[0]] !== '');
}
function add_(n, o) { sh_(n).appendRow(SH[n].map(k => o[k] !== undefined ? o[k] : '')); }
function set_(n, row, ch) { Object.keys(ch).forEach(k => { const c = SH[n].indexOf(k); if (c >= 0) sh_(n).getRange(row, c + 1).setValue(ch[k]); }); }
const clean_ = o => { const c = Object.assign({}, o); delete c._row; return c; };
const csv_ = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean);
const pub_ = u => ({ id: u.id, email: u.email, nom: u.nom, fav_tags: csv_(u.fav_tags) });

// ---------- sécurité ----------
function hash_(pw, salt) {
  let d = salt + pw;
  for (let i = 0; i < 500; i++) d = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, d + salt));
  return d;
}
function session_(u) {
  const t = Utilities.getUuid() + Utilities.getUuid();
  add_('Sessions', { token: t, user_id: u.id, expires: Date.now() + 30 * 864e5 });
  return { token: t, user: pub_(u) };
}
function auth_(token) {
  const s = rows_('Sessions').find(x => x.token === token);
  if (!s || Number(s.expires) < Date.now()) throw new Error('SESSION_INVALIDE');
  const u = rows_('Users').find(x => x.id === s.user_id);
  if (!u) throw new Error('SESSION_INVALIDE');
  return u;
}
const mail_ = b => String(b.email || '').trim().toLowerCase();

// ---------- actions (une par fonction : facile à tester seule) ----------
const A = {
  ping: () => ({ pong: true, sheets: Object.keys(SH).map(n => n + ' : ' + (sh_(n) ? 'ok' : 'MANQUANT')) }),
  register: b => {
    if (b.code !== PropertiesService.getScriptProperties().getProperty('INVITE')) throw new Error('Code d’invitation incorrect');
    const email = mail_(b);
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Email invalide');
    if (String(b.password || '').length < 8) throw new Error('Mot de passe : 8 caractères minimum');
    if (rows_('Users').some(u => u.email === email)) throw new Error('Un compte existe déjà avec cet email');
    const salt = Utilities.getUuid();
    const u = { id: 'U' + Date.now(), email, nom: b.nom || email.split('@')[0], salt, hash: hash_(b.password, salt), fav_tags: '', created: new Date().toISOString() };
    add_('Users', u);
    return session_(u);
  },
  login: b => {
    const u = rows_('Users').find(x => x.email === mail_(b));
    if (!u || u.hash !== hash_(String(b.password || ''), u.salt)) throw new Error('Email ou mot de passe incorrect');
    return session_(u);
  },
  me: (b, u) => pub_(u),
  'me.fav': (b, u) => { set_('Users', u._row, { fav_tags: (b.tags || []).join(',') }); return true; },

  'items.list': () => rows_('Items').map(clean_),
  'items.add': (b, u) => {
    const it = Object.assign({}, b.item, { id: 'V' + String(Date.now()).slice(-8), date_ajout: new Date().toISOString(), proprio: u.id });
    add_('Items', it); return it;
  },
  'items.update': (b, u) => {
    const it = rows_('Items').find(i => i.id === b.id); if (!it) throw new Error('Vêtement introuvable : ' + b.id);
    const ch = {}; Object.keys(b.changes).forEach(k => { if (k !== 'id') ch[k] = b.changes[k]; });
    if ('proprio' in ch && it.proprio && it.proprio !== u.id) throw new Error('Ce vêtement appartient à un autre profil');
    if (ch.proprio) ch.proprio = u.id;
    set_('Items', it._row, ch); return true;
  },
  'items.delete': b => {
    const it = rows_('Items').find(i => i.id === b.id); if (!it) throw new Error('Vêtement introuvable');
    sh_('Items').deleteRow(it._row); return true;
  },
  upload: b => {
    const it = DriveApp.getFoldersByName('garde-robe-photos');
    const folder = it.hasNext() ? it.next() : DriveApp.createFolder('garde-robe-photos');
    const f = folder.createFile(Utilities.newBlob(Utilities.base64Decode(b.data), b.mime, b.name));
    f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return { id: f.getId() };
  },

  'tags.list': () => rows_('Config').map(clean_),
  'tags.add': b => {
    const t = String(b.tag || '').trim(); if (!t) throw new Error('Nom vide');
    if (rows_('Config').some(x => x.tag === t)) throw new Error('Ce tag existe déjà');
    add_('Config', { tag: t, couleur: b.couleur || '#e6e6e6', groupe: 3 }); return true;
  },
  'tags.color': b => {
    const t = rows_('Config').find(x => x.tag === b.tag); if (!t) throw new Error('Tag introuvable');
    set_('Config', t._row, { couleur: b.couleur }); return true;
  },
  'tags.delete': b => {
    const t = rows_('Config').find(x => x.tag === b.tag); if (!t) throw new Error('Tag introuvable');
    sh_('Config').deleteRow(t._row);
    rows_('Items').forEach(i => { const l = csv_(i.tags); if (l.indexOf(b.tag) >= 0) set_('Items', i._row, { tags: l.filter(x => x !== b.tag).join(',') }); });
    return true;
  },

  'lists.list': (b, u) => rows_('Lists').filter(l => l.user_id === u.id).map(clean_),
  'lists.create': (b, u) => { add_('Lists', { id: 'L' + Date.now(), user_id: u.id, nom: b.nom, item_ids: '' }); return true; },
  'lists.toggle': (b, u) => {
    const l = own_(b.listId, u), ids = csv_(l.item_ids), i = ids.indexOf(b.itemId);
    if (i >= 0) ids.splice(i, 1); else ids.push(b.itemId);
    set_('Lists', l._row, { item_ids: ids.join(',') }); return true;
  },
  'lists.delete': (b, u) => { sh_('Lists').deleteRow(own_(b.listId, u)._row); return true; }
};
function own_(id, u) {
  const l = rows_('Lists').find(x => x.id === id && x.user_id === u.id);
  if (!l) throw new Error('Liste introuvable'); return l;
}

// ---------- point d’entrée web ----------
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return out_({ ok: true, data: 'API garde-robe en ligne' }); }
function doPost(e) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const b = JSON.parse(e.postData.contents), fn = A[b.action];
    if (!fn) throw new Error('Action inconnue : ' + b.action);
    const user = ['ping', 'register', 'login'].indexOf(b.action) >= 0 ? null : auth_(b.token);
    return out_({ ok: true, data: fn(b, user) });
  } catch (err) { return out_({ ok: false, error: String(err.message || err) }); }
  finally { lock.releaseLock(); }
}
