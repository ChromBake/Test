import React from 'react';

export const CATS = { Haut: 'haut', Pantalon: 'pantalon', Jupe: 'jupe', Robe: 'robe', Combinaison: 'combinaison', Veste: 'veste', Chapeau: 'chapeau', Accessoire: 'accessoire', Bijoux: 'bijoux', Ceinture: 'ceinture', Chaussettes: 'chaussettes', Chaussures: 'chaussures', Props: 'props' };

// Icône PNG utilisée comme masque : prend la couleur du thème (violet / rose en mode sombre)
export default function Icon({ cat }) {
  const f = CATS[cat];
  return f ? <i className="ico" style={{ '--m': `url(${import.meta.env.BASE_URL}icons/${f}.png)` }} /> : <span>👕</span>;
}
