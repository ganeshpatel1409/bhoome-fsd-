export const CADASTRAL_PLOTS = [
  {
    type: 'Polygon',
    coordinates: [[
      [77.59442, 12.97120],
      [77.59442, 12.97150],
      [77.59455, 12.97172],
      [77.59495, 12.97172],
      [77.59495, 12.97120],
      [77.59442, 12.97120],
    ]],
  },
  {
    type: 'Polygon',
    coordinates: [[
      [77.59495, 12.97120],
      [77.59495, 12.97172],
      [77.59545, 12.97165],
      [77.59595, 12.97145],
      [77.59595, 12.97120],
      [77.59495, 12.97120],
    ]],
  },
  {
    type: 'Polygon',
    coordinates: [[
      [77.59442, 12.97075],
      [77.59442, 12.97120],
      [77.59495, 12.97120],
      [77.59495, 12.97075],
      [77.59442, 12.97075],
    ]],
  },
  {
    type: 'Polygon',
    coordinates: [[
      [77.59495, 12.97075],
      [77.59495, 12.97120],
      [77.59595, 12.97120],
      [77.59595, 12.97075],
      [77.59495, 12.97075],
    ]],
  },
  {
    type: 'Polygon',
    coordinates: [[
      [77.59442, 12.97030],
      [77.59442, 12.97075],
      [77.59495, 12.97075],
      [77.59495, 12.97030],
      [77.59442, 12.97030],
    ]],
  },
  {
    type: 'Polygon',
    coordinates: [[
      [77.59495, 12.97030],
      [77.59495, 12.97075],
      [77.59595, 12.97075],
      [77.59595, 12.97030],
      [77.59495, 12.97030],
    ]],
  },
];

export const KNOWN_ULPIN_MAPPINGS = {
  'PP-NVN-SRY-000001': CADASTRAL_PLOTS[0],
  'SYN-MP-SYN-01-001-001': CADASTRAL_PLOTS[0],
  'PP-NVN-SRY-000002': CADASTRAL_PLOTS[1],
  'SYN-MP-SYN-01-001-002': CADASTRAL_PLOTS[1],
  'PP-NVN-SRY-000003': CADASTRAL_PLOTS[2],
  'SYN-MP-SYN-01-001-003': CADASTRAL_PLOTS[2],
  'PP-NVN-SRY-000004': CADASTRAL_PLOTS[3],
  'SYN-MP-SYN-01-001-004': CADASTRAL_PLOTS[3],
  'PP-NVN-SRY-000005': CADASTRAL_PLOTS[4],
  'SYN-MP-SYN-01-001-005': CADASTRAL_PLOTS[4],
  'PP-NVN-SRY-000006': CADASTRAL_PLOTS[5],
  'SYN-MP-SYN-01-001-006': CADASTRAL_PLOTS[5],
  'PP-NVN-SRY-000014': CADASTRAL_PLOTS[2],
};

export function getRoadAlignedGeometry(ulpin) {
  const cleanUlpin = ulpin ? ulpin.trim().toUpperCase() : '';
  if (KNOWN_ULPIN_MAPPINGS[cleanUlpin]) {
    return KNOWN_ULPIN_MAPPINGS[cleanUlpin];
  }
  const sum = [...cleanUlpin].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const idx = cleanUlpin ? sum % CADASTRAL_PLOTS.length : 0;
  return CADASTRAL_PLOTS[idx];
}

export function getRoadAlignedMultiPolygon(ulpin) {
  const poly = getRoadAlignedGeometry(ulpin);
  return {
    type: 'MultiPolygon',
    coordinates: [poly.coordinates],
  };
}
