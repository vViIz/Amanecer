import { BathroomLayout } from "./enums/bathroom-layout.enum";
import { PropertyCondition } from "./enums/condition.enum";
import { SpecialFloor } from "./enums/floor.enum";
import { Orientation } from "./enums/orientation.enum";
import { ParkingType } from "./enums/parking-type.enum";
import { PropertyType } from "./enums/property-type.enum";
import { ViewType } from "./enums/view-type.enum";
import { serverTimestamp } from 'firebase/firestore';
import { Timestamp } from 'firebase/firestore';
      
export interface Apartment{
    id: string;
    userId: string;     
    createdAt: Timestamp;
    updatedAt: Timestamp;
    status: 'active' | 'inactive';
    images?: string[];
    hidePhone: boolean; 

    address:{
        district: string;
        neighborhood: string;
        street: string;
        houseNumber: string;
        hideNumber: boolean;  
    }

    price: number;
    roomCount: number;
    size: number;

    type?: PropertyType;
    condition?: PropertyCondition;
    view?: ViewType;
    orientation?: Orientation;
    parking?: ParkingType;
    bathroomLayout?: BathroomLayout;
    floor?: SpecialFloor | number;

    elevator?: boolean;
    balcony?: boolean;
    balconySize?: number;
    airConditioning?: boolean; 
    energyEfficient?: boolean;
    barrierFree?: boolean;
    gardenConnection?: boolean;
    animalFriendly?: boolean;

    description: string;
    utilities?: number;  //rezsi
    commonCharges?: number;  //közösköltség
    attic?: boolean;
    furnished?: boolean;
    minimumRentalPeriod?: number;
    numberOfFloors?: number;
}