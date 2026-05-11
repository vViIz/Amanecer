import { SpecialFloor } from "../models/enums/floor.enum";

export function floorOrder(value: SpecialFloor | number | string | null | undefined): number {

  if (value === null || value === undefined) return -Infinity;

  if (typeof value === 'number') return value;

  if (typeof value === 'string' && !isNaN(Number(value))) {
    return Number(value);
  }

  switch (value) {
    case SpecialFloor.Basement: return -1;
    case SpecialFloor.Ground: return 0;
    case SpecialFloor.Mezzanine: return 0.5;
    case SpecialFloor.Above10: return 11;
    default: return -Infinity;
  }
}