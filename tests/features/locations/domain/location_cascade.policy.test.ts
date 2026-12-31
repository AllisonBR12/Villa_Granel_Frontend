import { describe, expect, it } from 'vitest';
import type { location_province } from '@/features/locations/domain/location_catalog.entity';
import {
  find_cantons_by_province,
  find_districts_by_canton,
} from '@/features/locations/domain/location_cascade.policy';

const provinces: location_province[] = [
  {
    code: '2',
    name: 'Alajuela',
    cantons: [
      {
        code: '201',
        name: 'Alajuela',
        districts: [{ code: '20101', name: 'Alajuela' }],
      },
      {
        code: '210',
        name: 'San Carlos',
        districts: [
          { code: '21001', name: 'Quesada' },
          { code: '21013', name: 'Pocosol' },
        ],
      },
    ],
  },
];

describe('location_cascade.policy', () => {
  it('returns cantons of the selected province by code', () => {
    expect(find_cantons_by_province(provinces, '2')).toHaveLength(2);
    expect(find_cantons_by_province(provinces, '2')[1].code).toBe('210');
  });

  it('returns empty array when province code is unknown or empty', () => {
    expect(find_cantons_by_province(provinces, '9')).toEqual([]);
    expect(find_cantons_by_province(provinces, '')).toEqual([]);
  });

  it('returns districts of the selected canton from prefiltered cantons', () => {
    const cantons = find_cantons_by_province(provinces, '2');
    expect(find_districts_by_canton(cantons, '210')).toEqual([
      { code: '21001', name: 'Quesada' },
      { code: '21013', name: 'Pocosol' },
    ]);
  });

  it('returns empty array when canton code is unknown or not in prefiltered list', () => {
    const cantons = find_cantons_by_province(provinces, '2');
    expect(find_districts_by_canton(cantons, '101')).toEqual([]);
  });
});
