import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';


import { debounceTime, distinctUntilChanged, of, skip, switchMap } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { User } from '../../../../../core/models/User';
import { LocationService } from '../../../../../core/services/location.service';


@Component({
  selector: 'app-address',
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './address.component.html',
  styleUrl: './address.component.scss',
  changeDetection: ChangeDetectionStrategy.Default 
})
export class AddressComponent implements OnInit {
  @Input() user!: User | null;
  @Input() group!: FormGroup;
  @Output() next = new EventEmitter<void>();

  locationData: Record<string, string[]> = {}; //pl: {"VI. kerület": ["Terézváros", "Andrássy út"]}
  allDistricts: string[] = [];
  allNeighborhoods: string[] = [];
 
  streetSuggestions: string[] = [];
  showStreetDropdown = false;

  /*
  Hogy megakadályozzuk, hogy a valueChanges esemény már a form inicializálásakor lefusson.
  True-ra állítjuk miután betöltöttük a szükséges adatokat (kerületek, városrészek), és a kezdő értékek be lettek állítva.
  Nélküle a form valueChanges akkor is lefutna, amikor még nem a felhasználó változtat, hanem a rendszer állít be adatot.
  */
  private formInitialized = false;

  constructor(private locationService: LocationService) {}

  ngOnInit() {
    this.locationService.getLocationData().subscribe(data => {
      this.locationData = data;
      this.allDistricts = Object.keys(data);

      const currentDistrict = this.group.get('district')?.value;
      if (currentDistrict) {
        this.allNeighborhoods = this.locationData[currentDistrict] || [];
      }

      this.formInitialized = true;
    });


    //új kerület választás, városrészek listájának firssitáse, korábban válaszottérték törlése
    this.group.get('district')?.valueChanges.subscribe(district => {
      if (!this.formInitialized) return; // 🔒 védelem init alatti lefutásra
      this.allNeighborhoods = this.locationData[district] || [];
      this.group.get('neighborhood')?.setValue(null);
    });


    this.group.get('street')?.valueChanges.pipe(
      debounceTime(200), // vár 2 másodpercet, hogy a gépelés ne küldjün túl sok kérést
      distinctUntilChanged(), //csak akkor frissít, ha az érték tényleg megváltozot
      //switchMap: újabb kérés érkezésekor az előző kérés eredményét eldobja
      switchMap(value => {
        if (value && value.length >= 3) {
          return this.locationService.getStreets(value);
        }
        return of([]);
      })
    ).subscribe(streets => {
      this.streetSuggestions = streets;
      this.showStreetDropdown = streets.length > 0;
    });
  }





  onNext() {
    if (this.group.valid) {
      this.next.emit();
    } else {
      this.group.markAllAsTouched(); 
    }
  }





  selectStreet(street: string) {
    /*
    emitEvent: false =>  
    Ne indítson új valueChanges eseményt, vagyis ne triggerelje újra az utcanévre vonatkozó keresést (autocomplete lekérdezést), mert most már manuálisan kiválasztott értékről van szó.
    Ezzel elkerüli, hogy új találatok jöjjenek, miközben már kiválasztottunk egyet.
    */
    this.group.get('street')?.setValue(street, { emitEvent: false }); 
    this.streetSuggestions = []; 
    this.showStreetDropdown = false;
  }





  //dropdown megejlenésének szabályozása
  onStreetFocus() {
    const input = this.group.get('street')?.value || '';

    if (
      input.length >= 3 &&
      this.streetSuggestions.length > 0 &&
      !(this.streetSuggestions.length === 1 && this.streetSuggestions[0] === input)
    ){
      this.showStreetDropdown = true;
    } else {
      this.showStreetDropdown = false;
    }
  }
}
