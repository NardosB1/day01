import { BadRequestException, Injectable, PipeTransform } from "@nestjs/common";
import { AREAS, type Area } from "../orders/order.types.js";

// "bole", "BOLE" and " Bole " all become "Bole"; "adama" is a 400.
// An absent parameter passes through as undefined, so the filter stays optional.
@Injectable()
export class ParseAreaPipe implements PipeTransform<unknown, Area | undefined> {
  transform(value: unknown): Area | undefined {
    if (value === undefined) return undefined;

    // ?area=a&area=b arrives as an array, which is not a single area either.
    if (typeof value !== "string") {
      throw new BadRequestException("area must be a single value");
    }

    const wanted = value.trim().toLowerCase();
    const match = AREAS.find((area) => area.toLowerCase() === wanted);
    if (!match) {
      throw new BadRequestException(`Unknown area "${value}". Expected one of: ${AREAS.join(", ")}`);
    }
    return match;
  }
}
