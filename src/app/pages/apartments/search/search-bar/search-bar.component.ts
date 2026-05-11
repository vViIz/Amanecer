import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, EventEmitter, HostListener, Input, OnDestroy, OnInit, Output, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NumericMax4Directive } from "../../../../shared/directives/numeric-max4.directive";
import { LocationTag } from '../../../../core/models/LocationTag';
import { LocationService } from '../../../../core/services/location.service';
import { Observable, Subscription } from 'rxjs';


type SearchFieldKey = 'location' | 'price' | 'size' | 'roomCount';

interface SearchFieldConfig {
  key: SearchFieldKey;
  label: string;
  type: 'text' | 'range';
  flex: number;
  placeholder?: string;
  hasButton?: boolean;
}

@Component({
  selector: 'app-search-bar',
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    CommonModule,
    NumericMax4Directive
],
  templateUrl: './search-bar.component.html',
  styleUrl: './search-bar.component.scss'
})

export class SearchBarComponent implements AfterViewInit, OnInit, OnDestroy {

  /*
  Mi az a ElementRef?
  Angular-ban, amikor lekérsz egy DOM elemet (@ViewChild vagy @ViewChildren),
  kapsz egy ElementRef-et. Ez nem maga a DOM elem, hanem egy csomag, ami tartalmazza 
  a DOM elemet a nativeElement property-ben.
  Tehát fieldInputs.nativeElement = maga a <input> DOM elem
  */

  @Input() form!: FormGroup;
  @ViewChild('searchBar') searchBarRef!: ElementRef;
  @ViewChildren('fieldInput', { read: ElementRef })
  fieldInputs!: QueryList<ElementRef<HTMLInputElement>>;

  @ViewChildren('optionItem', { read: ElementRef })
  optionItems!: QueryList<ElementRef<HTMLElement>>;

  activeIndex: number | null = null;
  hoverIndex: number | null = null;
  previousActiveIndex: number | null = null;

  dropdownStyle: any = {};
  dropdownOpen: boolean = false;
  highlightStyle: any = {};

  fields: SearchFieldConfig[] = [
    { key: 'location', label: 'APARTMENTS.LOCATION', type: 'text', placeholder: 'APARTMENTS.LOCATION_PLACEHOLDER', flex: 4},
    { key: 'price', label: 'APARTMENTS.PRICE', type: 'range', flex: 2},
    { key: 'size', label: 'APARTMENTS.SIZE', type: 'range', flex: 2},
    { key: 'roomCount', label: 'APARTMENTS.ROOM_COUNT', type: 'range', flex: 4, hasButton: true },
  ];

  locationInput = '';
  allOptions: LocationTag[] = [];
  filteredOptions: LocationTag[] = [];
  showNoResult = false;
  activeOptionIndex = 0;
  isSearching = false;
  isSuggesting = false;
  readonly MAX_LOCATION_TAGS = 50;

  locationMap: Record<string, string[]> = {};
  districtOptions: LocationTag[] = [];
  

  @Output() search = new EventEmitter<void>();

  @Input() search$!: Observable<void>;
  private sub?: Subscription;


  

  constructor(
    private locationService: LocationService, 
    private translate: TranslateService
  ){}

  



  ngOnInit(): void {
    this.locationService.getLocationOptions().subscribe(opts => {
      this.allOptions = opts;
    })


    this.locationService.getLocationData().subscribe(data => {
      this.locationMap = data;

      this.districtOptions = Object.keys(data).map(key => ({
        type: 'district' as const,
        value: key,
        labelKey: 'SEARCH_COMPONENT.DISTRICT_WITH_NUMBER',
      }));
    });


    this.sub = this.search$?.subscribe(() => {
      this.closeDropdown();
    });
  }


  /* 
  Ez biztosítja, hogy az updateHighlight() csak azután fusson le, hogy az Angular teljesen kirenderelte a komponenst és a DOM-ot.
  ngAfterViewInit() az Angular lifecycle hook, ami akkor fut le, amikor a view és a gyerek komponensek view-jai már inicializálva lettek.
  Azonban még ebben a hookban is lehet, hogy a DOM még nem 100%-ban frissült (pl. ha *ngIf, @ViewChild, @ContentChild vagy animáció van).
  Ezért használjuk a setTimeout(..., 0) trükköt:
  Ez aszinkron módon, a böngésző következő "tickjében" hajtódik végre – vagyis biztosan akkor, amikor a DOM már tényleg teljesen kész van.
  Például ha túl korán, mielőtt az element létrejött, akarjuk kiszámolni a szélessségét, akkor 0-át fogunk kapni. 
  Alternatíva: NgZone.onStable.
  */
  ngAfterViewInit() {
    setTimeout(() => {
      this.updateHighlight(),
      this.updateDropdown();
    }, 0); 
  }





  ngOnDestroy() {
    this.sub?.unsubscribe();
  }

  closeDropdown() {
    this.dropdownOpen = false;
  }




  onSearchClick(event: MouseEvent) {
    event.stopPropagation();
    event.preventDefault();
    this.activeIndex = null;
    this.updateHighlight();
    this.search.emit();
  }
 







  onLocationInput(event: Event){
    const value = (event.target as HTMLInputElement).value;
    this.locationInput = value;

    const LOCAL_MIN = 2;
    const STREET_MIN = 3;

    this.filteredOptions = [];
    this.showNoResult = false;
    this.isSearching = false;
    this.activeOptionIndex = 0;

    if (value.length < LOCAL_MIN) {
      this.isSuggesting = false;
      this.filteredOptions = [];
      this.showNoResult = false;
      return;
    }

    this.isSuggesting = true;

    const q = this.normalizeLocationText(value);

    const localMatches = this.allOptions
      .filter(o =>
        this.normalizeLocationText(
          o.type === 'district'
            ? this.getDistrictLabel(o.value)
            : o.value
        ).includes(q)
      )
      .filter(o => !this.isAlreadySelected(o))

    this.filteredOptions = [...localMatches];

    if (value.length < STREET_MIN) {

      this.showNoResult = this.filteredOptions.length === 0;
      return;
    }

    this.isSearching = true;
    this.showNoResult = false;

    this.locationService.getStreets(value).subscribe(streets => {
      if (this.locationInput !== value) return;

      const streetOptions: LocationTag[] = streets
        .map(name => ({
          type: 'street' as const,
          value: name
        }))
        .filter(s => !this.isAlreadySelected(s));

      this.filteredOptions = [...localMatches, ...streetOptions];
      this.activeOptionIndex = 0;
      this.isSearching = false;
      this.showNoResult = this.filteredOptions.length === 0;
    });
  }


  selectLocation(tag: LocationTag) {

    if (this.isLocationLimitReached) {
      return; 
    }

    const control = this.form.get('location');
    if (!control) return;

    const current: LocationTag[] = control.value || [];

    let finalTag = tag;

    if (tag.type === 'district') {
      finalTag = {
        type: 'district',
        value: tag.value.toUpperCase()
      };
    }

    //plusz védelem, bár elvileg az ui nem engedi már a duplikációt, de elfér
    if (current.some(t => t.type === tag.type && t.value === tag.value)){
      return;
    }

    control.setValue([...current, tag]);

    this.locationInput = '';
    this.filteredOptions = [];
    this.showNoResult = false;
    this.isSuggesting = false;
  }


  private isAlreadySelected(option: LocationTag): boolean {
    return this.locationTags.some(
      t => t.type === option.type && t.value === option.value
    );
  }


  // Visszaadja a location mezőbe lévő tag-eket
  get locationTags(): LocationTag[] {
    return this.form.get('location')!.value || [];
  }


  /*
  Miért nem csak módosítjuk az erdeti tömböt és push-oljuk az új éréket?
  Habár gond nélkül hozzá tudjuk adni az új elemet, és a tömb valójában ugyanaz a tömb marad,
  de ez nem midig váltja ki az Angulat change detection-t, azaz a formControl értéke 
  nem érzékeli automatikusan, hogy változott a tömb tartalma.
  Következmény: a template nem frissül.

  Miért jó az alábbi megoldás? 
  Új tömböt hozunk létre, teljesen új objektum a memória címen. Az Angular látja,
  hogy teljesen új érték jött, és emiatt triggereli a valueChanges eseményt, 
  illetve frissíti a UI-t.

  Ez az immutabilitás lényege: Nem módosítjuk a régit, hanem létrehozunk egy újat,
  ami garantálja, hogy Angular érzékelni fogja a változást.

  A ... (spread operator) annyit csinál, hogy szétszedi a tömb elemeit, és külön-külön 
  behelyezi az új tömbbe, így létrejön egy lapos (egy dimmenziós), új tömb 
  a régi elemekből plusz az új értékből.
  */
  addLocationTag() {
    const value = this.locationInput.trim();
    if (!value) return;

    const control = this.form.get('location');
    if (!control) return;

    //lekérjük a jellenlegi tage-eket a controlból (ha van)
    const current = control.value || [];

    control.setValue([
      ...current,
      { value }
    ]);

    this.locationInput = '';
  }


  removeLocationTag(index: number) {
    const control = this.form.get('location');
    if (!control) return;

    //másolat késíztés a jellenlegi tag-ok tömbjéről, majd az index-edik elem törlése
    const tags = [...control.value];
    tags.splice(index, 1);

    control.setValue(tags);
  }


  clearAllLocationTags() {
    const control = this.form.get('location');
    if (!control) return;

    control.setValue([]);
  }
  

  /* 
  Amikor a felhasználó az Enter billentyűt nyom a location input mezőben.
  event.preventDefault(); Megakadályozza, hogy a form submit-eljen Enterre, mert különben frissülne az oldal.
  event.stopPropagation(); Megakadályozza, hogy az esemény átmenjen a szülő elemre, ami például bezárhatná a dropdown-t. 
  Tehát az enter hatására asjuk hozzá az akuális inputot új tag-ként.
  */
  onLocationEnter(event: KeyboardEvent) {
    event.preventDefault();
   
    if(this.filteredOptions.length === 1){
      this.selectLocation(this.filteredOptions[0]);
    }
  }


  onLocationKeyDown(event: KeyboardEvent){
    if (!this.isSuggesting) return;

    if(event.key === 'Enter'){
      event.preventDefault();
      event.stopImmediatePropagation();

      if(this.filteredOptions.length > 0){
        const selected = this.filteredOptions[this.activeOptionIndex];
        if (selected){
          this.selectLocation(selected);
        }
      }

      return;
    }

    if (!this.filteredOptions.length) return;


    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
         if (this.activeOptionIndex < this.filteredOptions.length - 1) {
          this.activeOptionIndex++;
          this.scrollActiveOptionIntoView();
        }
        break;

      case 'ArrowUp':
        event.preventDefault();
        if (this.activeOptionIndex > 0) {
          this.activeOptionIndex--;
          this.scrollActiveOptionIntoView();
        }
        break;

      case 'Escape':
        this.filteredOptions = [];
        this.isSuggesting = false;
        this.showNoResult = false;
        break;
    }
  }


  onOptionHover(index: number) {
    if (this.activeOptionIndex !== index) {
      this.activeOptionIndex = index;
    }
  }


  private scrollActiveOptionIntoView() {
    const items = this.optionItems?.toArray();
    const active = items?.[this.activeOptionIndex];

    if (!active) return;

    active.nativeElement.scrollIntoView({
      block: 'nearest',
      behavior: 'smooth'
    });
  }


  get isLocationLimitReached(): boolean {
    return this.locationTags.length >= this.MAX_LOCATION_TAGS;
  }


  isDistrictDisabled(d: LocationTag): boolean {
    // ha elértük a limitet ÉS ez a district nincs kiválasztva
    return this.isLocationLimitReached && !this.isDistrictSelected(d);
  }








  /*
  A min minidig kisebb legyen mint a max!
  emitEvent: false, nem vált ki valueChanges eseményt, mert ez csak belső logikai korrekció
  */
  checkSwap(fieldKey: string) {
    const group = this.form.get(fieldKey) as FormGroup;
    const min = group.get('min')?.value;
    const max = group.get('max')?.value;

    if (min != null && max != null && min > max) {
      group.setValue({ min: max, max: min }, { emitEvent: false });
    }
  }


  getFieldDisplayText(field: SearchFieldConfig): string {
    //location
    if (field.type === 'text') {
      const value = this.form.get(field.key)?.value;

      if (!value || (Array.isArray(value) && value.length === 0)) {
        return field.placeholder!; 
      }

      if (Array.isArray(value)) {
        if (value.length <= 1) {
          return value.map(v => this.getLocationDisplayValue(v)).join(' ');
        } else {
          return this.translate.instant('SEARCH_COMPONENT.SELECTED_COUNT', { count: value.length });
        }
      }

      return value;
    }

    // price, size, roomCount
    const fieldGroup = this.form.get(field.key) as FormGroup;
    const min = fieldGroup.get('min')?.value;
    const max = fieldGroup.get('max')?.value;

    if (min && max) return `${min} – ${max}`;
    if (min) return `min. ${min}`;
    if (max) return `max. ${max}`;
    return 'min. – max.';
  }


  private getLocationDisplayValue(tag: LocationTag): string {
    if (tag.type === 'district') {
      return this.translate.instant(
        'SEARCH_COMPONENT.DISTRICT_WITH_NUMBER',
        { number: tag.value }
      );
    }

    return tag.value;
  }


  getSearchBarElement(){
    return this.searchBarRef.nativeElement;
  }


  /*
  Angular template-ben nem lehet direkt castolni FormControl-t,
  ezért itt a TypeScript cast (as FormControl) van.
  */
  getControl(field: 'location' | 'price' | 'size' | 'roomCount', type?: 'min' | 'max'): FormControl {
    if(field === 'location'){
      return this.form.get(`${field}`) as FormControl;
    }
    return this.form.get(`${field}.${type}`) as FormControl;
  }


  onRangeEnter(event: Event, fieldKey: string) {
    const keyboardEvent = event as KeyboardEvent;

    event.preventDefault();      // ne submiteljen
    event.stopPropagation();     // ne ugorjon fókusz

    this.checkSwap(fieldKey);

    (event.target as HTMLInputElement).blur();
  }








  
  setHover(index: number | null) {
    this.hoverIndex = index;
  }


  setActive(index: number) {
    //ha ugyanarra kattintunk akkor törli az aktív mezőt, egyékétn beálítja az újat
    if (this.activeIndex === index) {
      this.previousActiveIndex = this.activeIndex;
      this.activeIndex = null;
    } else {
      this.previousActiveIndex = this.activeIndex;
      this.activeIndex = index;
    }

    //ha a loctionra kattintunk lenyílik a dropdown
    this.dropdownOpen = (this.activeIndex === 0);
    this.updateHighlight();
    this.updateDropdown(); 

    /*
    Input fókusz kezelése
    setTimeout(), az input biztos, hogy a DOM-ba legyen

    A filedInputs az egy QueryList
    A QueryList egy dinamikusan frissülő, tömb-szerű Angular objektum,
    ami a template-ből lekért elemeket vagy komponenseket tartalmazza,
    és .toArray()-val sima tömbbé alakítható.

    A .map(i => i.nativeElement) azt csinálja, hogy a QueryList-ben lévő ElementRef-ekből 
    kiveszi a tényleges DOM elemet, így kapsz egy sima JavaScript tömböt a tényleges
    <input> elemekből, amin már lehet például .focus()-t hívni vagy olvasni a .value-t.
    */
    if (this.activeIndex !== null) {
      setTimeout(() => {
        const inputs = this.fieldInputs
        .toArray()
        .map(i => i.nativeElement);
        
        if (inputs.length === 0) return;

        //location, ha csak egy input mező van, akkor kizárásos alapon ott a focus mindig
        if (inputs.length === 1) {
          inputs[0].focus();
          return;
        }

        // Ha 2 input van, akkor fókusz az első üresre, ha nincs üres akkor pedig az elsőre
        const first = inputs[0];
        const second = inputs[1];

        if (!first.value) {
          first.focus();
        } else if (!second.value) {
          second.focus();
        } else {
          first.focus();
        }
      });
    }
  }


  //kiemeli az active filed-et + csúszó animáció
  updateHighlight() {
    /*
    .querySelectorAll('.search-field') A DOM metódus, ami minden olyan gyerekelemet kiválaszt,
    ami rendelkezik .search-field CSS osztállyal. Visszaad egy NodeList-t, ami hasonló
    egy tömbhöz, minden elem HTMLDivElement vagy HTMLInputElement lehet.
    Tehát a filedElemts tárolja a 4 filedet (location, price, size, roomCount)
    */
    const fieldElements = this.searchBarRef.nativeElement.querySelectorAll('.search-field');
    
    //ha nincs aktív mez eltünteti a highlight-ot
    if (this.activeIndex === null) {
      this.highlightStyle = {
        width: '0px',
        left: '0px',
        opacity: 0,
        transition: 'none' 
      };
      return;
    }

    /*
    Itt "kivesszük" a fieldElments aktív elemét. És utána ennek az elemnek fogjuk kiszámolni a
    offseLeft és offseWidth tulajdonsgá, hogy be tudjuk pozicionálni ezt az egészet. 
    */
    const activeField = fieldElements[this.activeIndex] as HTMLElement;

    /*
    Ha nincs előző mező, akkor nincs animáció, a sáv csak egyszerűen megejelenik
    ha van előző aktív mező, a highlight elcsúszik az előz mezőről az új mezőre
    Kiszámoljuk mettl meddig tart px-ben aza dott activemező.
    */
    this.highlightStyle = {
      left: `${activeField.offsetLeft}px`,
      width: `${activeField.offsetWidth}px`,
      opacity: 1,
      transition: this.previousActiveIndex === null ? 'none' : 'all 0.3s ease'
    };
  }


  updateDropdown() {
    //ha van aktív index és ha ez éppenségge a location
    const isLocationActive= this.activeIndex !== null 
      && this.fields[this.activeIndex].key === 'location';
    
    if (!isLocationActive) {
      this.dropdownOpen = false;
      this.dropdownStyle = {};
      return;
    }
  
    /*
    getBoundingClientRect(): egy DOM metódus, ami visszaadja egy HTML elem méretét 
    és pozícióját a viewporthoz (látható képernyőrészhez) viszonyítva.
    top, left, bottom, right, width, height
    Tehát tudjuk a searchBar és az activeField pozicióját innentől.
    */
    const activeField = this.searchBarRef.nativeElement
      .querySelectorAll('.search-field')[this.activeIndex!] as HTMLElement;
    const searchBarRect = this.searchBarRef.nativeElement.getBoundingClientRect();
    const activeFieldRect = activeField.getBoundingClientRect();

    const searchBarWidth = this.searchBarRef.nativeElement.offsetWidth;

    // ha kisebb, mint 1000px, legyen a dropdown szélessége a search baré
    let width: number;
    if (window.innerWidth < 1000) {
      width = searchBarWidth;
    } else {
      width = 700;
    }

    /*
    Ez kiszámítja, hogy az aktív mező (activeField) bal széle milyen távolságra van 
    a search bar bal szélétől.
    A getBoundingClientRect().left az elemet a képernyő (viewport) bal szélétől méri.

    Példa: 
    activeFieldRect.left = 300 (300px-re van a viewport bal szélétől)
    searchBarRect.left = 100 (a search bar 100px-re van balról)
    left = 300 - 100 = 200 : Tehát a mező bal széle 200px-re van a search bar bal szélétől 
    */
    

    const offset = getComputedStyle(this.searchBarRef.nativeElement)
      .getPropertyValue('--dropdown-offset');

    let left = activeFieldRect.left - searchBarRect.left;
    const top = activeField.offsetTop + activeField.offsetHeight + parseInt(offset, 10);

    // Ha kilógna jobbra a dropdown, toljuk vissza
    if (left + width > searchBarRect.width) {
      left = Math.max(searchBarRect.width - width, 0);
    }

    // Soha ne legyen nagyobb mint a search bar
    width = Math.min(width, searchBarRect.width);

    this.dropdownStyle = {
      top: `${top}px`,
      left: `${left}px`,
      width: `${width}px`,
      display: 'block'
    };
    this.dropdownOpen = true;
    //ts mondja hol van, scss mondja hogyan néz ki
  }
  




  

  
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;

    // ha a kattintás nem a search-baron belül történt, akkor kikapcsoljuk az aktív mezőt
    if (!target.closest('.search-bar')) {
      this.activeIndex = null;
      this.updateHighlight();
      this.updateDropdown(); 
    }
  }


  @HostListener('window:resize')
  onResize() {
    this.updateHighlight();
    this.updateDropdown(); 
  }








  toggleDistrict(d: LocationTag) {
  
    const control = this.form.get('location');
    if (!control) return;

    const current: LocationTag[] = control.value ?? [];

    const index = current.findIndex(
      t => t.type === 'district' && t.value === d.value
    );

    if (index >= 0) {
      control.setValue(current.filter((_, i) => i !== index));
    } else {
      control.setValue([
        ...current,
        { type: 'district', value: d.value }
      ]);
    }
  }


  isDistrictSelected(d: LocationTag): boolean {
    return this.locationTags.some(
      t => t.type === 'district' && t.value === d.value
    );
  }





  // egységes formára hozuk az inputot a location.json-ban lévő kulcsokkhoz (I, II, IV....)
  private normalizeLocationText(value: string): string {
    let v = value.toLowerCase();

    // arab szám felismerése (1 vagy 2 számjegy)
    const numberMatch = v.match(/\b(\d{1,2})\b/);
    if (numberMatch) {
      const num = Number(numberMatch[1]);
      if (num >= 1 && num <= 23) {
        v = v.replace(numberMatch[1], this.toRoman(num));
      }
    }

    return v
      .replace(/\./g, '')                 // pont
      .replace(/kerület|district/g, '')   // szavak
      .replace(/\s+/g, ' ')               // szóköz
      .trim();
  }


  /* 
  arab szám -> római szám 
  Végig megyünk a ma-on a nagyobtól a kisebbig (sorrend!)
  Amíg az aktuális szám nagyobb egyenlő, mint az épen vizsgált map (18 >= 10) 
  addig használjuk: result = 'x' és új num = 18-10 = 8.
  Tovább megyönk a kilencre, annál nem angyobba nyolc, így megint tovább megyünk aztán 8 >= 5,
  ezért result = 'XV', majd így továb és a végeredmény a legvégén result = 'XVIII'
  */
  private toRoman(num: number): string {
    const map: [number, string][] = [
      [10, 'x'],
      [9, 'ix'],
      [5, 'v'],
      [4, 'iv'],
      [1, 'i'],
    ];

    let result = '';
    for (const [value, roman] of map) {
      while (num >= value) {
        result += roman;
        num -= value;
      }
    }
    return result;
  }


  getDistrictLabel(value: string): string {
    return this.translate.instant(
      'SEARCH_COMPONENT.DISTRICT_WITH_NUMBER',
      { number: value }
    );
  }
}