import {
  type Geometry,
  Coordinates,
  isLinearRing,
  LineString,
  MultiLineString,
  MultiPoint,
  MultiPolygon,
  Point,
  Polygon,
} from '@neutral/geojson/geojson';
import { z } from 'zod';

/* MARK: - Longitude & Latitude */
export const LongitudeSchema = z.number().min(-180).max(180);
export const LatitudeSchema = z.number().min(-90).max(90);

export type LongitudeDTO = z.input<typeof LongitudeSchema>;
export type LatitudeDTO = z.input<typeof LatitudeSchema>;

/* MARK: - Coordinates */
export const CoordinatesSchema = z
  .tuple([LongitudeSchema, LatitudeSchema])
  .transform(([longitude, latitude]) => new Coordinates([longitude, latitude]));

export type CoordinatesDTO = z.input<typeof CoordinatesSchema>;

/* MARK: - BBox (2D or 3D) */
export const BBoxSchema = z.union([
  z.tuple([z.number(), z.number(), z.number(), z.number()]), // 2D
  z.tuple([z.number(), z.number(), z.number(), z.number(), z.number(), z.number()]), // 3D
]);

export type BBoxDTO = z.input<typeof BBoxSchema>;

/* MARK: - Linear ring */
const LinearRingSchema = z
  .array(CoordinatesSchema)
  .refine((ring) => isLinearRing(ring), 'Ring must be closed and have at least 4 positions.');

/* MARK: - Geometry: Point */
export const PointGeometrySchema = z
  .object({
    type: z.literal('Point'),
    coordinates: CoordinatesSchema,
    bbox: BBoxSchema.optional(),
  })
  .transform((value) => new Point(value.coordinates, value.bbox));

export type PointGeometryDTO = z.input<typeof PointGeometrySchema>;

/* MARK: - Geometry: MultiPoint */
export const MultiPointGeometrySchema = z
  .object({
    type: z.literal('MultiPoint'),
    coordinates: z.array(CoordinatesSchema).nonempty(),
    bbox: BBoxSchema.optional(),
  })
  .transform((value) => new MultiPoint(value.coordinates, value.bbox));

export type MultiPointGeometryDTO = z.input<typeof MultiPointGeometrySchema>;

/* MARK: - Geometry: LineString */
export const LineStringGeometrySchema = z
  .object({
    type: z.literal('LineString'),
    coordinates: z.array(CoordinatesSchema).min(2),
    bbox: BBoxSchema.optional(),
  })
  .transform((value) => new LineString(value.coordinates, value.bbox));

export type LineStringGeometryDTO = z.input<typeof LineStringGeometrySchema>;

/* MARK: - Geometry: MultiLineString */
export const MultiLineStringGeometrySchema = z
  .object({
    type: z.literal('MultiLineString'),
    coordinates: z.array(z.array(CoordinatesSchema).min(2)).nonempty(),
    bbox: BBoxSchema.optional(),
  })
  .transform((value) => new MultiLineString(value.coordinates, value.bbox));

export type MultiLineStringGeometryDTO = z.input<typeof MultiLineStringGeometrySchema>;

/* MARK: - Geometry: Polygon */
export const PolygonGeometrySchema = z
  .object({
    type: z.literal('Polygon'),
    coordinates: z.array(LinearRingSchema).min(1),
    bbox: BBoxSchema.optional(),
  })
  .transform((value) => new Polygon(value.coordinates, value.bbox));

export type PolygonGeometryDTO = z.input<typeof PolygonGeometrySchema>;

/* MARK: - Geometry: MultiPolygon */
export const MultiPolygonGeometrySchema = z
  .object({
    type: z.literal('MultiPolygon'),
    coordinates: z.array(z.array(LinearRingSchema).min(1)).min(1),
    bbox: BBoxSchema.optional(),
  })
  .transform((value) => new MultiPolygon(value.coordinates, value.bbox));

export type MultiPolygonGeometryDTO = z.input<typeof MultiPolygonGeometrySchema>;

/* MARK: - Geometry Union */
export const GeometrySchema = z.union([
  PointGeometrySchema,
  MultiPointGeometrySchema,
  LineStringGeometrySchema,
  MultiLineStringGeometrySchema,
  PolygonGeometrySchema,
  MultiPolygonGeometrySchema,
]) satisfies z.ZodType<Geometry>;

export type GeometryDTO = z.input<typeof GeometrySchema>;
