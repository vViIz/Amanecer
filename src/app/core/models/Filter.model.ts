import { BathroomLayout } from "./enums/bathroom-layout.enum";
import { PropertyCondition } from "./enums/condition.enum";
import { SpecialFloor } from "./enums/floor.enum";
import { Orientation } from "./enums/orientation.enum";
import { ParkingType } from "./enums/parking-type.enum";
import { PropertyType } from "./enums/property-type.enum";
import { ViewType } from "./enums/view-type.enum";
import { LocationTag } from "./LocationTag";

export interface Filter{
    location?: LocationTag[];
    minPrice?: number;
    maxPrice?: number;
    minSize?: number;
    maxSize?: number;
    minRoomCount?: number;
    maxRoomCount?: number;

    minFloor?: SpecialFloor | number;
    maxFloor?: SpecialFloor | number;

    type?: PropertyType[];
    condition?: PropertyCondition[];
    view?: ViewType[];
    orientation?: Orientation[];
    parking?: ParkingType[];
    bathroomLayout?: BathroomLayout[];

    elevator?: boolean; // false = mindegy, true = igen
    balcony?: boolean;
    airConditioning?: boolean; 
    energyEfficient?: boolean;
    barrierFree?: boolean;
    gardenConnection?: boolean;

    animalFriendly?: boolean;
    onlyWithImages?: boolean;
    
}