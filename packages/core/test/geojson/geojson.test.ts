import { type BBox, Coordinates, isLinearRing, Point, Polygon } from '@neutral/geojson/geojson';
import { PolygonGeometrySchema } from '@neutral/geojson/geojson-schemas';
import { describe, expect, it } from 'vitest';

const openRing: [number, number][] = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
];

describe('GeoJSON', () => {
  // MARK: - Coordinates

  it.each<[string, [number, number]]>([
    ['longitude', [Number.NaN, 0]],
    ['latitude', [0, Number.NaN]],
  ])('given a NaN %s, when coordinates are created, then it throws', (_name, position) => {
    expect(() => new Coordinates(position)).toThrow();
  });

  // MARK: - Point

  it.each<[string, BBox | undefined, object]>([
    ['a bounding box', [0, 0, 3, 3], { type: 'Point', coordinates: [1, 2], bbox: [0, 0, 3, 3] }],
    ['no bounding box', undefined, { type: 'Point', coordinates: [1, 2] }],
  ])('given %s, when a Point is serialized, then it is plain JSON', (_name, bbox, expected) => {
    const sut = new Point(new Coordinates([1, 2]), bbox);

    const result = sut.toJSON();

    expect(result).toStrictEqual(expected);
  });

  // MARK: - Linear ring

  it.each<[string, boolean, [number, number][]]>([
    [
      'a closed ring',
      true,
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 0],
      ],
    ],
    ['an open ring', false, openRing],
    [
      'a closed ring of three positions',
      false,
      [
        [0, 0],
        [1, 1],
        [0, 0],
      ],
    ],
  ])('given %s, when it is checked as a linear ring, then it returns %s', (_name, expected, positions) => {
    const ring = positions.map((position) => new Coordinates(position));

    const result = isLinearRing(ring);

    expect(result).toBe(expected);
  });

  it('given an open ring, when a Polygon is created, then it throws', () => {
    const ring = openRing.map((position) => new Coordinates(position));

    expect(() => new Polygon([ring])).toThrow();
  });

  it('given an open ring, when a Polygon geometry is parsed, then it fails', () => {
    const input = { type: 'Polygon', coordinates: [openRing] };

    const result = PolygonGeometrySchema.safeParse(input);

    expect(result.success).toBe(false);
  });
});
