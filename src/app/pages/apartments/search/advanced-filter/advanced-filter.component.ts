import { CommonModule } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MultiCustomSelectComponent } from '../../../../shared/ui/form/multi-custom-select/multi-custom-select.component';
import { PropertyType } from '../../../../core/models/enums/property-type.enum';
import { PropertyCondition } from '../../../../core/models/enums/condition.enum';
import { ViewType } from '../../../../core/models/enums/view-type.enum';
import { Orientation } from '../../../../core/models/enums/orientation.enum';
import { ParkingType } from '../../../../core/models/enums/parking-type.enum';
import { BathroomLayout } from '../../../../core/models/enums/bathroom-layout.enum';
import { SortOption } from '../../../../core/models/SortOption';
import { SpecialFloor } from '../../../../core/models/enums/floor.enum';
import { CustomSelectComponent } from "../../../../shared/ui/form/custom-select/custom-select.component";
import { floorOrder } from '../../../../core/utils/floor-utils';


type FloorSide = 'min' | 'max';

@Component({
  selector: 'app-advanced-filter',
  imports: [
    CommonModule, 
    MultiCustomSelectComponent, 
    TranslateModule, 
    CustomSelectComponent,
    ReactiveFormsModule,
  ],

  templateUrl: './advanced-filter.component.html',
  styleUrl: './advanced-filter.component.scss'
})

export class AdvancedFilterComponent implements OnInit {
 
  // megkapjuk a filtersForm advenced groupját
  @Input() form!: FormGroup;
  @Output() close = new EventEmitter<void>();
  @Output() resetAll = new EventEmitter<void>();
  @Output() search = new EventEmitter<void>();


  // CUSTOM-SELECT COMPONENT (filters-extra)
  floorOptions: SortOption[] = [];
  openSelectKey: 'floorMin' | 'floorMax' | null = null;


  // MULTI-CUSTOM-SELECT COMPONENT (filters-multi)
  multipleValuableFields = this.generateMultipleValuableFields();
  openDropdownIndex: number | null = null;


  // (filters-radio)
  radioFilters = [
    {key: 'elevator', label: 'APARTMENTS.ELEVATOR'},
    {key: 'balcony', label: 'APARTMENTS.BALCONY'},
    {key: 'airConditioning', label: 'APARTMENTS.AIR_CONDITIONING'},
    {key: 'energyEfficient', label: 'APARTMENTS.ENERGY_EFFICIENT'},
    {key: 'gardenConnection', label: 'APARTMENTS.GARDEN_CONNECTION'},
    {key: 'barrierFree', label: 'APARTMENTS.BARRIER_FREE'},
  ]


  constructor(private translate: TranslateService){

  }




  ngOnInit(): void {
    this.floorOptions = this.buildFloorOptions();

    this.translate.onLangChange.subscribe(() => {
      this.floorOptions = this.buildFloorOptions();
    });
  }





  onSearchClick(event: MouseEvent) {
    event.stopPropagation();
    event.preventDefault();
    this.search.emit();
  }





  closePanel() {
    this.closeAllSelects(); // bezárjuk a custom selctet (floor)
    this.close.emit(); // esemény küldése a szülőnek, hogy zárja a panelt
  }





  onResetClick() {
    this.resetAll.emit();
  } 





  @HostListener('document:pointerdown', ['$event'])
  onDocumentPointerDown(event: PointerEvent) {
    const target = event.target as HTMLElement;

    // ha a kattintás NEM custom-selecten belül történt akkor is zárjuk
    if (!target.closest('app-custom-select')) {
      this.openSelectKey = null;
    }
  }





  get featuresGroup(): FormGroup {
    return this.form.get('features') as FormGroup;
  }

  get floorGroup(): FormGroup {
    return this.form.get('floor') as FormGroup;
  }


  





  // CUSTOM-SELECT COMPONENT

  //összerakja a dropdown listát amit az user lát
  buildFloorOptions(): SortOption[] {
    const options: SortOption[] = [
      { value: SpecialFloor.Basement, label: 'APARTMENTS.BASEMENT' },
      { value: SpecialFloor.Mezzanine, label: 'APARTMENTS.MEZZANINE' },
      { value: SpecialFloor.Ground, label: 'APARTMENTS.GROUND' },
    ];

    for (let i = 1; i <= 10; i++) {
      options.push({
        value: i.toString(),
        label: this.translate.instant('APARTMENTS.FLOOR_WITH_NUMBER', { floor: i })
      });
    }

    options.push({
      value: SpecialFloor.Above10,
      label: 'APARTMENTS.ABOVE10'
    });

    return options;
  }



  //ez fut le ha min vagy max emeletet választ az user
  onFloorChange(side: FloorSide, value: string) {
    const floorGroup = this.form.get('floor') as FormGroup;

    //új érték beállítása az egyik oldalon
    floorGroup.get(side)?.setValue(value);

    const min = floorGroup.get('min')?.value as string;
    const max = floorGroup.get('max')?.value as string;

    if (floorOrder(min) > floorOrder(max)) {
      if (side === 'min') {
        // min lett túl nagy, max vissza abszolút maxra
        floorGroup.get('max')?.setValue(SpecialFloor.Above10);
      } else {
        // max lett túl kicsi, min vissza abszolút minre
        floorGroup.get('min')?.setValue(SpecialFloor.Basement);
      }
    }
  }



  // egyszerre mindig csak az egyik select lehet nyitva
  toggleSelect(key: 'floorMin' | 'floorMax') {
    this.openSelectKey = this.openSelectKey === key ? null : key;
  }
  


  // ha bezárjuk a advanced panelt akkor zárjuk be a custom-selectet is
  closeAllSelects() {
    this.openSelectKey = null;
  }








  // MULTI-CUSTOM-SELECT COMPONENT

  isDropdownOpen(index: number) {
    return this.openDropdownIndex === index;
  }
  


  toggleDropdown(index: number) {
    if (this.openDropdownIndex === index) {
      this.openDropdownIndex = null; // zárjuk, ha ugyanarra kattintottak
    } else {
      this.openDropdownIndex = index; // újra nyitjuk
    }
  }



  // pl. key: 'bathroomLayout', values: ['separate', 'combined']
  onMultiChange(key: string, values: any[]) {
    if (values.includes('any') && values.length > 1) {
      this.form.get(key)?.setValue(['any']);
    } else {
      this.form.get(key)?.setValue(values);
    }
  }



  // multi-custom-select komponeshez legyártja az adatokat (html: filters-multi)
  generateMultipleValuableFields() {
    const enums = [
      { key: 'type', label: `APARTMENTS.TYPE`, enumObj: PropertyType, prefix: 'APARTMENTS.PROPERTY_TYPE' },
      { key: 'condition', label: `APARTMENTS.CONDITION`, enumObj: PropertyCondition, prefix: 'APARTMENTS.CONDITION_TYPE' },
      { key: 'view', label: `APARTMENTS.VIEW`, enumObj: ViewType, prefix: 'APARTMENTS.VIEW_TYPE' },
      { key: 'orientation', label: `APARTMENTS.ORIENTATION`, enumObj: Orientation, prefix: 'APARTMENTS.ORIENTATION_TYPE' },
      { key: 'parking', label: `APARTMENTS.PARKING`, enumObj: ParkingType, prefix: 'APARTMENTS.PARKING_TYPE' },
      { key: 'bathroomLayout', label: `APARTMENTS.BATHROOM_LAYOUT`, enumObj: BathroomLayout, prefix: 'APARTMENTS.BATHROOM_TYPE' },
    ];

    
    // map() végig megy soronként és minden elemhez új objektumot gyárt
    return enums.map(f => ({
      key: f.key,   
      label: f.label,   
      options: this.enumToOptionsWithLabelKey(f.enumObj, f.prefix), 
    }));
  }



  /*
  Object.values(BathroomLayout) = ['separate', 'combined', 'both']
  .map() = 
  [{ value: 'separate', labelKey: 'BATHROOM_TYPE.separate' }
   { value: 'combined', labelKey: 'BATHROOM_TYPE.combined' }
   { value: 'both', labelKey: 'BATHROOM_TYPE.both' }]

  */
  enumToOptionsWithLabelKey(enumObj: object, keyPrefix: string) {
    return Object.values(enumObj).map(value => ({
      value,
      labelKey: `${keyPrefix}.${value}`
    }));
  }
}