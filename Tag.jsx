import React from 'react';
import { fg } from '../api.js';

export const tag = (n, col, cls = '') => <span key={n} className={'tag ' + cls} style={{ background: col(n), color: fg(col(n)) }}>{n}</span>;
