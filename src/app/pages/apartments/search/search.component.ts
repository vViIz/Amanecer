import {
  Component,
  ElementRef,
  HostListener,
  OnInit,
  ViewChild,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { SearchBarComponent } from './search-bar/search-bar.component';
import { AdvancedFilterComponent } from './advanced-filter/advanced-filter.component';
import { OverlayModule } from '@angular/cdk/overlay';
import { PortalModule } from '@angular/cdk/portal';
import { LocationTag } from '../../../core/models/LocationTag';
import { SpecialFloor } from '../../../core/models/enums/floor.enum';
import { Filter } from '../../../core/models/Filter.model';
import { ApartmentService } from '../../../core/services/apartment.service';
import { Subject, take } from 'rxjs';
import { ActivatedRoute, Params, Router } from '@angular/router';

const DEFAULT_MIN_FLOOR = SpecialFloor.Basement;
const DEFAULT_MAX_FLOOR = SpecialFloor.Above10;

const MULTI_SELECT_FIELDS = [
  'type',
  'condition',
  'view',
  'orientation',
  'parking',
  'bathroomLayout',
] as const;

type MultiSelectField = (typeof MULTI_SELECT_FIELDS)[number];

@Component({
  selector: 'app-search',
  imports: [
    TranslateModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SearchBarComponent,
    AdvancedFilterComponent,
    PortalModule,
    OverlayModule,
  ],
  templateUrl: './search.component.html',
  styleUrl: './search.component.scss',
})
export class SearchComponent implements OnInit {
  // az advanced-panel pozicionáláshoz
  @ViewChild('searchBar', { read: ElementRef })
  searchBar!: ElementRef<HTMLElement>;

  //dinamikus style, illetve nyitott/zárt állapot az advanced panelhez
  dropdownStyle: any = {};
  dropdownOpen: boolean = false;

  filtersForm!: FormGroup;

  /*
  Mivel a search nem látja a serach-bar dropdownját ezért nem zárja be 
  amikor az advanced panel search buttonjára kattintunk
  */
  private searchSubject = new Subject<void>();
  search$ = this.searchSubject.asObservable();

  constructor(
    private fb: FormBuilder,
    private apartmentService: ApartmentService,
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  /*
  FormBuilder könnyítés a this.fb.control(), this.fb.group(), this.fb.array()
  location: [''] = new FormControl([]) == this.fb.control<>([]) 
  Majdnem úgyanazt érjük el ezzel a hárommal. A [''] csak egyetlen string értéket tárol,
  a new FormControl([]) tud tömböt is, de nincs típusbiztonság, míg 
  a this.fb.control<type>([]) tud tömböt kezelni és típusosan.    
  */
  ngOnInit(): void {
    this.filtersForm = this.fb.group({
      searchFields: this.fb.group({
        location: this.fb.control<LocationTag[]>([]),
        price: this.fb.group({
          min: [
            null,
            [
              Validators.min(0),
              Validators.max(9999),
              Validators.pattern(/^\d{1,4}$/),
            ],
          ],
          max: [
            null,
            [
              Validators.min(0),
              Validators.max(9999),
              Validators.pattern(/^\d{1,4}$/),
            ],
          ],
        }),

        size: this.fb.group({
          min: [
            null,
            [
              Validators.min(0),
              Validators.max(9999),
              Validators.pattern(/^\d{1,4}$/),
            ],
          ],
          max: [
            null,
            [
              Validators.min(0),
              Validators.max(9999),
              Validators.pattern(/^\d{1,4}$/),
            ],
          ],
        }),

        roomCount: this.fb.group({
          min: [
            null,
            [
              Validators.min(0),
              Validators.max(9999),
              Validators.pattern(/^\d{1,4}$/),
            ],
          ],
          max: [
            null,
            [
              Validators.min(0),
              Validators.max(9999),
              Validators.pattern(/^\d{1,4}$/),
            ],
          ],
        }),
      }),

      advanced: this.fb.group({
        floor: this.fb.group({
          min: [SpecialFloor.Basement],
          max: [SpecialFloor.Above10],
        }),
        type: [['any']],
        condition: [['any']],
        view: [['any']],
        orientation: [['any']],
        parking: [['any']],
        bathroomLayout: [['any']],
        features: this.fb.group({
          elevator: [false],
          balcony: [false],
          airConditioning: [false],
          energyEfficient: [false],
          barrierFree: [false],
          gardenConnection: [false],
          animalFriendly: [false],
          onlyWithImages: [false],
        }),
      }),
    });

    /*
    Összegzés a keresésünk 3 alakban van
    1. Form állapot = amit az user lát / állít
    2. Filter modell = ezt küldjük tovább a servicnek
    3. URL(query params) = ez ami mejelenik az url-ben

    Az ngOnInit ugye minde alkalomma lefut ha betölt az oldal, És megnézük, hogy van e query param,
    ha van => vissztöltjük, így a keresés akkor se veszik el ha a frissit az ember
    ha nincs => nyílván nem történik semmi, minden hirdetés látszik, az url "üres"
    */
    this.route.queryParams.subscribe((params) => {
      if (Object.keys(params).length === 0) {
        this.apartmentService.initAllApartments();
        return;
      }

      //url -> Filter modell
      //const filter = this.deserializeFilter(params);

      // filter -> form = ha volt keresés akkor  frissités esetén az ui mezőket beállatjuk
      // (az user pont azt látja amit az URl jelent)
      //this.filtersForm.patchValue(this.mapFilterToForm(filter));

      //és valban le is futatjuk a kersést (nyílvána filter modellt küldjük hátra)
      //this.apartmentService.search(filter);

      const filter = this.deserializeFilter(params);

      this.filtersForm.patchValue(this.mapFilterToForm(filter));
      this.apartmentService.search(filter);
    });
  }

  get searchFieldsForm(): FormGroup {
    return this.filtersForm.get('searchFields') as FormGroup;
  }

  get advancedForm(): FormGroup {
    return this.filtersForm.get('advanced') as FormGroup;
  }

  // ADVANCED-PANEL NYÍTÁS, ZRÁRÁS, POZICIÓ SZÁMLÁLÁS
  openAdvanced(event: MouseEvent) {
    event.stopPropagation();
    this.dropdownOpen = true;
    this.updateDropdownPosition();
  }

  closeAdvanced() {
    this.dropdownOpen = false;
  }

  //advanced panel position kiszámolás, a searchBar-hoz igazítva
  updateDropdownPosition() {
    const element = this.searchBar.nativeElement as HTMLElement;

    this.dropdownStyle = {
      position: 'absolute',
      top: `${element.offsetTop + element.offsetHeight + 10}px`,
      left: `0px`,
      width: `${element.offsetWidth}px`,
    };
  }

  //görgeésnél ne zárodjon be automatikusan
  @HostListener('window:scroll')
  onScroll() {
    if (this.dropdownOpen) {
      this.updateDropdownPosition();
    }
  }

  @HostListener('window:resize')
  onResize() {
    if (this.dropdownOpen) {
      this.updateDropdownPosition();
    }
  }

  /*
  as earchbar feletti 92px padding miatt (ez pozicionálja), ha oda kattintunk
  nem zárja az advanced panelt, ez nyílván nem ideális (document:click miatt)
  erre megoldás az alábbi függvény
  */
  @HostListener('document:pointerdown', ['$event'])
  onDocumentPointerDown(event: PointerEvent) {
    const target = event.target as HTMLElement;

    const clickedInsideSearch = target.closest('app-search-bar') !== null;

    const clickedInsideAdvanced =
      target.closest('app-advanced-filter') !== null;

    const clickedAdvancedLink = target.closest('.advanced-link') !== null;

    if (
      !clickedInsideSearch &&
      !clickedInsideAdvanced &&
      !clickedAdvancedLink
    ) {
      this.closeAdvanced();
    }
  }

  onSearch() {
    //console.log(this.filtersForm.value);

    //form -> filter
    const filter = this.mapFormToFilter(this.filtersForm.value);

    // filter -> url = frissül az url az aktuális kereséssel
    this.router.navigate([], {
      queryParams: this.serializeFilter(filter),
    });

    //lefut a keressés
    this.apartmentService.search(filter);

    this.searchSubject.next();
    this.closeAdvanced();
  }

  // form -> filter
  private mapFormToFilter(formValue: any): Filter {
    const { searchFields, advanced } = formValue;

    const multiSelects = Object.fromEntries(
      MULTI_SELECT_FIELDS.map((key) => [key, this.stripAny(advanced[key])]),
    );

    return {
      location: searchFields.location,

      minPrice: this.toPrice(searchFields.price.min) ?? undefined,
      maxPrice: this.toPrice(searchFields.price.max) ?? undefined,

      minSize: searchFields.size.min ?? undefined,
      maxSize: searchFields.size.max ?? undefined,

      minRoomCount: searchFields.roomCount.min ?? undefined,
      maxRoomCount: searchFields.roomCount.max ?? undefined,

      minFloor: advanced.floor.min,
      maxFloor: advanced.floor.max,

      ...multiSelects,
      ...advanced.features,
    };
  }

  private stripAny(values: any[]): any[] | undefined {
    if (!values || values.includes('any')) return undefined;
    return values;
  }

  private toPrice(value: number | null): number | undefined {
    return value != null ? value * 1000 : undefined;
  }

  resetAllFilters() {
    this.filtersForm.reset({
      searchFields: {
        location: [],
        price: { min: null, max: null },
        size: { min: null, max: null },
        roomCount: { min: null, max: null },
      },
      advanced: {
        floor: {
          min: SpecialFloor.Basement,
          max: SpecialFloor.Above10,
        },
        type: ['any'],
        condition: ['any'],
        view: ['any'],
        orientation: ['any'],
        parking: ['any'],
        bathroomLayout: ['any'],

        features: {
          elevator: false,
          balcony: false,
          airConditioning: false,
          energyEfficient: false,
          barrierFree: false,
          gardenConnection: false,
          animalFriendly: false,
          onlyWithImages: false,
        },
      },
    });

    //url-et is ürere állítjuk
    this.router.navigate([], { queryParams: {} });

    // service függvény, újra minden hirdetés látszik
    this.apartmentService.resetToAll();
    this.closeAdvanced();
  }

  // filter -> url, az urlben csak string lehet, szóval át kell alakítani a filtert
  private serializeFilter(filter: Filter): Params {
    const params: Params = {
      minPrice: filter.minPrice ?? null,
      maxPrice: filter.maxPrice ?? null,
      minSize: filter.minSize ?? null,
      maxSize: filter.maxSize ?? null,

      minRoom: filter.minRoomCount ?? null,
      maxRoom: filter.maxRoomCount ?? null,

      elevator: filter.elevator ? 1 : null,
      balcony: filter.balcony ? 1 : null,
      air: filter.airConditioning ? 1 : null,
      energy: filter.energyEfficient ? 1 : null,
      barrier: filter.barrierFree ? 1 : null,
      garden: filter.gardenConnection ? 1 : null,
      animal: filter.animalFriendly ? 1 : null,
      withImg: filter.onlyWithImages ? 1 : null,

      loc: filter.location?.length
        ? filter.location.map((l) => `${l.type}:${l.value}`).join('|')
        : null,
    };

    //['flat','house'] -> "flat,house"
    for (const key of MULTI_SELECT_FIELDS) {
      params[key] = filter[key]?.join(',') ?? null;
    }

    if (this.isFloorActive(filter)) {
      params['minFloor'] = filter.minFloor;
      params['maxFloor'] = filter.maxFloor;
    }

    return params;
  }

  //url -> filter (oldal betöltéskor, amikor már volt keresés), serializeFilter tükörképe
  private deserializeFilter(params: Params): Filter {
    const parseFloor = (value: any, fallback: SpecialFloor) => {
      if (Object.values(SpecialFloor).includes(value)) {
        return value as SpecialFloor;
      }
      return fallback;
    };

    const multiSelects = Object.fromEntries(
      MULTI_SELECT_FIELDS.map((key) => [key, params[key]?.split(',')]),
    );

    return {
      minPrice: params['minPrice'] ? +params['minPrice'] : undefined,
      maxPrice: params['maxPrice'] ? +params['maxPrice'] : undefined,

      minSize: params['minSize'] ? +params['minSize'] : undefined,
      maxSize: params['maxSize'] ? +params['maxSize'] : undefined,

      minRoomCount: params['minRoom'] ? +params['minRoom'] : undefined,
      maxRoomCount: params['maxRoom'] ? +params['maxRoom'] : undefined,

      minFloor: parseFloor(params['minFloor'], DEFAULT_MIN_FLOOR),
      maxFloor: parseFloor(params['maxFloor'], DEFAULT_MAX_FLOOR),

      ...multiSelects,

      elevator: params['elevator'] === '1',
      balcony: params['balcony'] === '1',
      airConditioning: params['air'] === '1',
      energyEfficient: params['energy'] === '1',
      barrierFree: params['barrier'] === '1',
      gardenConnection: params['garden'] === '1',
      animalFriendly: params['animal'] === '1',
      onlyWithImages: params['withImg'] === '1',

      location: params['loc']
        ? params['loc'].split('|').map((raw: string) => {
            const [type, value] = raw.split(':');
            return {
              type: type as 'district' | 'street' | 'neighborhood',
              value,
            };
          })
        : undefined,
    };
  }

  //filter -> form
  private mapFilterToForm(filter: Filter) {
    const multiSelects = Object.fromEntries(
      MULTI_SELECT_FIELDS.map((key) => [key, filter[key] ?? ['any']]),
    );

    return {
      searchFields: {
        location: filter.location ?? [],
        price: {
          min: filter.minPrice != null ? filter.minPrice / 1000 : null,
          max: filter.maxPrice != null ? filter.maxPrice / 1000 : null,
        },
        size: {
          min: filter.minSize ?? null,
          max: filter.maxSize ?? null,
        },
        roomCount: {
          min: filter.minRoomCount ?? null,
          max: filter.maxRoomCount ?? null,
        },
      },
      advanced: {
        floor: {
          min: filter.minFloor ?? SpecialFloor.Basement,
          max: filter.maxFloor ?? SpecialFloor.Above10,
        },

        ...multiSelects,

        features: {
          elevator: !!filter.elevator,
          balcony: !!filter.balcony,
          airConditioning: !!filter.airConditioning,
          energyEfficient: !!filter.energyEfficient,
          barrierFree: !!filter.barrierFree,
          gardenConnection: !!filter.gardenConnection,
          animalFriendly: !!filter.animalFriendly,
          onlyWithImages: !!filter.onlyWithImages,
        },
      },
    };
  }

  private isFloorActive(filter: Filter): boolean {
    return (
      filter.minFloor !== DEFAULT_MIN_FLOOR ||
      filter.maxFloor !== DEFAULT_MAX_FLOOR
    );
  }
}
