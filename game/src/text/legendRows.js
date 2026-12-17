// Legend row lists for the right rail, with optional brass-eye row.
import { LEGEND_ROWS } from './labels.js';

const BASE = [
  { icon: 'warden', text: LEGEND_ROWS.warden },
  { icon: 'crate', text: LEGEND_ROWS.crates },
  { icon: 'lamp', text: LEGEND_ROWS.lamplight },
  { icon: 'foot', text: LEGEND_ROWS.step },
];

export function legendRows(hasBrassEye) {
  const rows = BASE.slice();
  if (hasBrassEye) rows.push({ icon: 'brassEye', text: LEGEND_ROWS.brassEye });
  rows.push({ icon: 'cork', text: LEGEND_ROWS.cork });
  rows.push({ icon: 'ledger', text: LEGEND_ROWS.ledger });
  return rows;
}
