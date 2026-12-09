import { useState, useEffect, useCallback } from 'react';

export const API_URL = import.meta.env.VITE_API_URL;
export const getToken = () => localStorage.getItem('gr_token');
export const setToken = (t) => (t ? localStorage.setItem('gr_token', t) : localStorage.removeItem('gr_token'));

// Appel unique vers Apps Script. Les messages d’erreur disent TOUJOURS quelle action a échoué.
export async function call(action, data = {}) {
  if (!API_URL) throw new Error('VITE_API_URL manquant : crée le fichier .env (voir .env.example)');
  let res;
  try {
    res = await fetch(API_URL, { method: 'POST', body: JSON.stringify({ action, token: getToken(), ...data }) });
  } catch (e) {
    throw new Error(`[${action}] réseau / CORS : ${e.message}`);
  }
  const j = await res.json().catch(() => null);
  if (!j) throw new Error(`[${action}] réponse illisible : vérifie le déploiement Apps Script (accès « Tout le monde », URL finissant par /exec)`);
  if (!j.ok) {
    if (j.error === 'SESSION_INVALIDE') { setToken(null); location.hash = '#/login'; }
    throw new Error(`[${action}] ${j.error}`);
  }
  return j.data;
}

// Petit cache : chaque écran charge ses propres données et affiche ses propres erreurs.
const cache = {};
export const bust = () => { for (const k in cache) delete cache[k]; };
export function useData(action, args = {}) {
  const key = action + JSON.stringify(args);
  const [s, set] = useState({ data: cache[key], err: null, loading: !cache[key] });
  const load = useCallback(async () => {
    set((x) => ({ ...x, loading: true, err: null }));
    try { const d = await call(action, args); cache[key] = d; set({ data: d, err: null, loading: false }); }
    catch (e) { set((x) => ({ ...x, err: e.message, loading: false })); }
  }, [key]); // eslint-disable-line
  useEffect(() => { load(); }, [load]);
  return { ...s, reload: load };
}
export function useColors() {
  const t = useData('tags.list'); const m = {};
  (t.data || []).forEach((x) => (m[x.tag] = x.couleur));
  return (n) => m[n] || '#e6e6e6';
}

export const csv = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);
export const imgUrl = (id) => (id.startsWith('http') ? id : 'https://lh3.googleusercontent.com/d/' + id);
export const parseItem = (r) => ({ ...r, taille: String(r.taille || ''), prix: parseFloat(String(r.prix || '').replace(',', '.')) || 0, tags: csv(r.tags), ids: csv(r.image_ids), imgs: csv(r.image_ids).map(imgUrl) });
export const STATUTS = ['À Vendre', 'Placard', 'Costume'];
export const fg = (h) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 140 ? '#8b1a6e' : '#fff'; };
export const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function shrink(file) {
  return new Promise((ok, ko) => {
    const r = new FileReader();
    r.onerror = () => ko(new Error('Lecture du fichier impossible'));
    r.onload = () => {
      const im = new Image();
      im.onerror = () => ko(new Error('Image illisible'));
      im.onload = () => {
        const k = Math.min(1, 1000 / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = im.width * k; c.height = im.height * k;
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        ok({ mime: 'image/jpeg', data: c.toDataURL('image/jpeg', 0.82).split(',')[1], name: 'photo-' + Date.now() + '.jpg' });
      };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  });
}
export const eur = (n) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
