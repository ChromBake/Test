import React from 'react';
import { useNavigate } from 'react-router-dom';

const GEAR = <svg viewBox="0 0 48 48" width="46" fill="none" stroke="currentColor" strokeWidth="3.5"><circle cx="24" cy="24" r="8" /><circle cx="24" cy="24" r="15.5" strokeWidth="6" strokeDasharray="5.2 5.2" /><circle cx="24" cy="24" r="13" fill="var(--bg)" /><circle cx="24" cy="24" r="7" /></svg>;
const BACK = <svg viewBox="0 0 24 24" width="40" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>;

export default function Head({ title, back, gear }) {
  const nav = useNavigate();
  return (
    <header>
      {back && <button className="ib l" onClick={() => nav(-1)} aria-label="Retour">{BACK}</button>}
      <h1>{title}</h1>
      {gear && <button className="ib r" onClick={() => nav('/profil')} aria-label="Profil">{GEAR}</button>}
    </header>
  );
}
