import { Coordinates, MultiPolygon, Point, Polygon } from '@neutral/geojson/geojson';
import { MultiPolygonGeometrySchema, PolygonGeometrySchema } from '@neutral/geojson/geojson-schemas';
import { describe, expect, it } from 'vitest';

const closedRing: [number, number][] = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 0],
];
const openRing: [number, number][] = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
];

function makeRing(positions: [number, number][]): Coordinates[] {
  return positions.map((position) => new Coordinates(position));
}

describe('GeoJSON', () => {
  it('rejects NaN coordinates', () => {
    expect(() => new Coordinates([Number.NaN, 0])).toThrow('Longitude must be between -180 and 180.');
    expect(() => new Coordinates([0, Number.NaN])).toThrow('Latitude must be between -90 and 90.');
  });

  it('serializes coordinates and optional bounding boxes as plain JSON', () => {
    const point = new Point(new Coordinates([1, 2]), [0, 0, 3, 3]);

    expect(point.toJSON()).toEqual({ type: 'Point', coordinates: [1, 2], bbox: [0, 0, 3, 3] });
    expect(new Point(new Coordinates([1, 2])).toJSON()).toEqual({ type: 'Point', coordinates: [1, 2] });
  });

  it('accepts closed linear rings only', () => {
    expect(new Polygon([makeRing(closedRing)]).coordinates).toHaveLength(1);
    expect(() => new Polygon([makeRing(openRing)])).toThrow('Polygon rings must be closed linear rings.');
    expect(() => new MultiPolygon([[makeRing(openRing)]])).toThrow('MultiPolygon rings must be closed linear rings.');
    expect(PolygonGeometrySchema.safeParse({ type: 'Polygon', coordinates: [closedRing] }).success).toBe(true);
    expect(PolygonGeometrySchema.safeParse({ type: 'Polygon', coordinates: [openRing] }).success).toBe(false);
    expect(PolygonGeometrySchema.safeParse({ type: 'Polygon', coordinates: [closedRing.slice(1)] }).success).toBe(
      false,
    );
    expect(MultiPolygonGeometrySchema.safeParse({ type: 'MultiPolygon', coordinates: [[openRing]] }).success).toBe(
      false,
    );
  });
});
