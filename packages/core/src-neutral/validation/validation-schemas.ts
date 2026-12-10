import {
  DateTimeSchema,
  LocalDateSchema,
  LocalTimeSchema,
  TimeZoneSchema,
  WeekdaySchema,
} from '@neutral/date-time/date-time-schemas';
import {
  BBoxSchema,
  CoordinatesSchema,
  GeometrySchema,
  LatitudeSchema,
  LineStringGeometrySchema,
  LongitudeSchema,
  MultiLineStringGeometrySchema,
  MultiPointGeometrySchema,
  MultiPolygonGeometrySchema,
  PointGeometrySchema,
  PolygonGeometrySchema,
} from '@neutral/geojson/geojson-schemas';
import { ObjectIdSchema } from '@neutral/object-id/object-id-schema';
import { z } from 'zod';

export type {
  DateTimeDTO,
  LocalDateDTO,
  LocalTimeDTO,
  TimeZoneDTO,
  WeekdayDTO,
} from '@neutral/date-time/date-time-schemas';
export type {
  BBoxDTO,
  CoordinatesDTO,
  GeometryDTO,
  LatitudeDTO,
  LineStringGeometryDTO,
  LongitudeDTO,
  MultiLineStringGeometryDTO,
  MultiPointGeometryDTO,
  MultiPolygonGeometryDTO,
  PointGeometryDTO,
  PolygonGeometryDTO,
} from '@neutral/geojson/geojson-schemas';
export type { ObjectIdDTO } from '@neutral/object-id/object-id-schema';

/* MARK: - Primitives */
const UUIDSchema = z.uuid();

export type UUIDDTO = z.input<typeof UUIDSchema>;

/* MARK: - Export */
export const ValidationSchemas = {
  // Primitives
  UUID: UUIDSchema,
  DateTime: DateTimeSchema,
  ObjectId: ObjectIdSchema,

  // Calendar & Time Zone
  LocalDate: LocalDateSchema,
  LocalTime: LocalTimeSchema,
  TimeZone: TimeZoneSchema,
  Weekday: WeekdaySchema,

  // Coordinates
  Longitude: LongitudeSchema,
  Latitude: LatitudeSchema,
  Coordinates: CoordinatesSchema,
  BBox: BBoxSchema,

  // Geometry
  PointGeometry: PointGeometrySchema,
  MultiPointGeometry: MultiPointGeometrySchema,
  LineStringGeometry: LineStringGeometrySchema,
  MultiLineStringGeometry: MultiLineStringGeometrySchema,
  PolygonGeometry: PolygonGeometrySchema,
  MultiPolygonGeometry: MultiPolygonGeometrySchema,
  Geometry: GeometrySchema,
};
