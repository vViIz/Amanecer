import { Apartment } from "../../core/models/Apartment";
import { BathroomLayout } from "../../core/models/enums/bathroom-layout.enum";
import { PropertyCondition } from "../../core/models/enums/condition.enum";
import { Orientation } from "../../core/models/enums/orientation.enum";
import { ParkingType } from "../../core/models/enums/parking-type.enum";
import { PropertyType } from "../../core/models/enums/property-type.enum";
import { ViewType } from "../../core/models/enums/view-type.enum";
import { SortOption } from "../../core/models/SortOption";




type ApartmentFieldKey = keyof Apartment;

export interface ApartmentField {
    key: ApartmentFieldKey;
    label: string;
    type: 'number' | 'select' | 'boolean';
    enumObj?: any;
    prefix?: string;
    options?: SortOption[];
}




export const APARTMENT_TABS: {
    id: string;
    label: string;
    fields: ApartmentField[];
}[] = [
        {
            id: 'rental',
            label: 'APARTMENTS.RENTAL_DETAILS',
            fields: [
                { key: 'price', label: 'APARTMENTS.PRICE', type: 'number' },
                { key: 'utilities', label: 'APARTMENTS.UTILITIES', type: 'number' },
                { key: 'commonCharges', label: 'APARTMENTS.COMMON_CHARGES', type: 'number' },
                { key: 'minimumRentalPeriod', label: 'APARTMENTS.MINIMUM_RENTAL_PERIOD', type: 'number' },
                { key: 'furnished', label: 'APARTMENTS.FURNISHED', type: 'boolean' },
                { key: 'animalFriendly', label: 'SEARCH_COMPONENT.ANIMAL_FRIENDLY', type: 'boolean' },
            ]
        },

        {
            id: 'layout',
            label: 'APARTMENTS.LAYOUT',
            fields: [
                { key: 'size', label: 'APARTMENTS.SIZE', type: 'number' },
                { key: 'roomCount', label: 'APARTMENTS.ROOM_COUNT', type: 'number' },
                { key: 'balconySize', label: 'APARTMENTS.BALCONY', type: 'number' },
                { key: 'floor', label: 'APARTMENTS.FLOOR', type: 'number' },
                { key: 'numberOfFloors', label: 'APARTMENTS.NUMBER_OF_FLOORS', type: 'number' },
            ]
        },

        {
            id: 'details',
            label: 'APARTMENTS.PROPERTY_DETAILS',
            fields: [
                { key: 'type', label: `APARTMENTS.TYPE`, enumObj: PropertyType, prefix: 'APARTMENTS.PROPERTY_TYPE', type: 'select' },
                { key: 'condition', label: `APARTMENTS.CONDITION`, enumObj: PropertyCondition, prefix: 'APARTMENTS.CONDITION_TYPE', type: 'select' },
                { key: 'view', label: `APARTMENTS.VIEW`, enumObj: ViewType, prefix: 'APARTMENTS.VIEW_TYPE', type: 'select' },
                { key: 'orientation', label: `APARTMENTS.ORIENTATION`, enumObj: Orientation, prefix: 'APARTMENTS.ORIENTATION_TYPE', type: 'select' },
                { key: 'parking', label: `APARTMENTS.PARKING`, enumObj: ParkingType, prefix: 'APARTMENTS.PARKING_TYPE', type: 'select' },
                { key: 'bathroomLayout', label: `APARTMENTS.BATHROOM_LAYOUT`, enumObj: BathroomLayout, prefix: 'APARTMENTS.BATHROOM_TYPE', type: 'select' },
            ]
        },

        {
            id: 'amenities',
            label: 'APARTMENTS.AMENITIES',
            fields: [
                { key: 'elevator', label: 'APARTMENTS.ELEVATOR', type: 'boolean' },
                { key: 'attic', label: 'APARTMENTS.ATTIC', type: 'boolean' },
                { key: 'airConditioning', label: 'APARTMENTS.AIR_CONDITIONING', type: 'boolean' },
                { key: 'energyEfficient', label: 'APARTMENTS.ENERGY_EFFICIENT', type: 'boolean' },
                { key: 'gardenConnection', label: 'APARTMENTS.GARDEN_CONNECTION', type: 'boolean' },
                { key: 'barrierFree', label: 'APARTMENTS.BARRIER_FREE', type: 'boolean' },
            ]
        }
    ];