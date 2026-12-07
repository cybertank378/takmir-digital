import { BaseValueObject } from "@/core/base/BaseValueObject";
import { err, ok, type Result } from "@/core/base/Result";
import { ValidationError } from "@/core/errors/ValidationError";

export interface CoordinatesValue {
  readonly latitude: number;
  readonly longitude: number;
}

export class Coordinates extends BaseValueObject<CoordinatesValue> {
  private constructor(value: CoordinatesValue) {
    super(value);
  }

  static create(latitude: number, longitude: number): Result<Coordinates, ValidationError> {
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      return err(
        new ValidationError("Latitude tidak valid", {
          latitude: ["Latitude harus berada di antara -90 dan 90"],
        }),
      );
    }

    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      return err(
        new ValidationError("Longitude tidak valid", {
          longitude: ["Longitude harus berada di antara -180 dan 180"],
        }),
      );
    }

    if (latitude === 0 && longitude === 0) {
      return err(
        new ValidationError("Koordinat tidak boleh (0, 0)", {
          latitude: ["Masukkan koordinat lokasi masjid yang valid"],
          longitude: ["Masukkan koordinat lokasi masjid yang valid"],
        }),
      );
    }

    return ok(new Coordinates({ latitude, longitude }));
  }
}
