import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, NgZone, OnInit } from '@angular/core';

import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ContactInfoComponent } from "./sections/contact-info/contact-info.component";

import { last, Observable } from 'rxjs';

import { AreaComponent } from './sections/area/area.component';
import { DescriptionComponent } from './sections/description/description.component';
import { PriceComponent } from './sections/price/price.component';
import { ɵEmptyOutletComponent } from "../../../../../node_modules/@angular/router/router_module.d-Bx9ArA6K";

import { nameValidator } from '../../../shared/validators/name.validator';
import { phoneNumberValidator } from '../../../shared/validators/phoneNumber.validator';
import { houseNumberValidator } from '../../../shared/validators/houseNumber.validator';
import { priceValidator } from '../../../shared/validators/price.validator';
import { TranslateModule } from '@ngx-translate/core';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';

import { AuthService } from '../../../core/services/auth.service';
import { FormStateService } from '../../../core/services/form-state.service';
import { ApartmentService } from '../../../core/services/apartment.service';
import { FieldState, FormState } from '../../../core/models/ListingFromState';
import { Apartment } from '../../../core/models/Apartment';
import { User } from '../../../core/models/User';
import { AddressComponent } from './sections/address/address.component';

import { serverTimestamp } from 'firebase/firestore';
import { FieldValue } from 'firebase/firestore';



@Component({
  selector: 'app-add-listing-form',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    ContactInfoComponent,
    AddressComponent,
    AreaComponent,
    DescriptionComponent,
    PriceComponent,
    TranslateModule,
    ModalComponent
],
  templateUrl: './add-listing-form.component.html',
  styleUrl: './add-listing-form.component.scss',
  changeDetection: ChangeDetectionStrategy.Default 
})
export class AddListingFormComponent implements OnInit {
  addListingForm!: FormGroup;
  desccriptionMaxLength: number = 1000;

  userData: User | null = null;

  /*
  Set : csak egyedi értékeket tárol (nincs duplikáció), nem kulcs-érték párosokat (mint az Object vagy Map), hanem simán egy értékhalmazt. 
  Itt létrehozunk egy új Set-et, ami számokat fog tárolni. 
  Kezdetben tartalmazza a 0-át, vagyis az első szekció már látogatottnak számít.
  .add(), .has() - benne van-e?, .delete()
  */
  visitedSections: Set<number> = new Set([0]);
  activeIndex: number= 0;
  allSectionsClosed: boolean = false;

  isInfoModalOpen = false;
  isSubmitting = false;
  
  sections = [
    { title: 'ADD_LISTING_FORM_FIELD_TITLE_CONTACT', key: 'contact' },
    { title: 'ADD_LISTING_FORM_FIELD_TITLE_ADDRESS', key: 'address' },
    { title: 'ADD_LISTING_FORM_FIELD_TITLE_AREA', key: 'area' },
    { title: 'ADD_LISTING_FORM_FIELD_TITLE_DESCRIPTION', key: 'description' },
    { title: 'ADD_LISTING_FORM_FIELD_TITLE_PRICE', key: 'price' }
  ];
  
  private isResetting = false;
  



  constructor(
    private authService: AuthService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private formStateService: FormStateService,
    private apartmentService: ApartmentService,
  ){}





  ngOnInit(): void {
    /*
    updateOn: 'blur'
    Egy opció, amellyel megadhatod, hogy a mező csak akkor frissíti az értékét, amikor elveszti a fókuszt (tehát például kikattintasz belőle), és csak akkor validálódik.
    Alapértelmezés: change. => , a form mezők értéke minden billentyűleütéskor (change) frissül és validálódik.
    */
    this.addListingForm = this.fb.group({
      contact: this.fb.group({
        firstName: ['', [Validators.required, nameValidator]],
        lastName: ['', [Validators.required, nameValidator]],
        phone: ['', [Validators.required, phoneNumberValidator()]],
        hidePhone: [false],
      }),
      address: this.fb.group({
        district: new FormControl('', {
          validators: [Validators.required],
          updateOn: 'change'
        }),
        neighborhood:  new FormControl('', {
          validators: [Validators.required],
          updateOn: 'change'
        }),
        street: new FormControl('', {
          validators: [Validators.required, Validators.maxLength(40)],
          updateOn: 'change'
        }),
        number:  ['', [Validators.required, houseNumberValidator(), Validators.maxLength(6)]],
        hideNumber: [false]
      }),
      area: this.fb.group({
        size: ['', [Validators.required, Validators.min(5), Validators.max(1000)]],
        rooms: ['', [Validators.required, Validators.min(1), Validators.max(20)]]
      }),
      description: this.fb.group ({
        description: new FormControl('', {
          validators: [Validators.required, Validators.maxLength(this.desccriptionMaxLength), Validators.minLength(15)],
          updateOn: 'change'
        }),
      }),
      price: this.fb.group ({
        price: new FormControl('', {
          validators: [Validators.required, priceValidator()],
          updateOn: 'change'
        }),
      })
    }, { updateOn: 'blur' });

    
    /*
    authService.user$ egy Observable, ami mindig tartalmazza a bejelentkezett felhasználó aktuális állapotát.
    Itt feliratkozunk erre az Observable-ra és valahányszor megváltozik a user állapota (pl. bejelentkezés), ez a callback újra lefut.
    */
    this.authService.user$.subscribe(user =>{
      this.userData = user;
      if (user) {
        const savedState = this.formStateService.loadState(user.uid); // betöltjük az előzőleg elemnetett űrlapot
        if (savedState) {
          this.restoreFormState(savedState); // visszálíítjuk az elmentett űrlapot, ha van ilyen
        }

        this.setupLocalFormAutoSave(user.uid);  // elindítjuk az automatikus mentést (egyszer)
      
        
        const { name, phoneNumber } = user;

        this.addListingForm.get('contact')?.patchValue({
          firstName: name?.firstname ?? '',
          lastName: name?.lastname ?? '',
          phone: phoneNumber ?? ''
        });
      }
    });

  }





  //kattintással való váltogatás a section-ok között
  setActive(index: number) {
    /*
    Az adott indexű szekciót már meglátogatta a user?
    Ha igen → akkor engedjük váltani oda.
    Ha nem → semmit nem csinál (vagyis nem lehet „átugrani” még nem látogatott szekciókat).
    */
    if (this.visitedSections.has(index)) {
      this.allSectionsClosed = false;
      this.activeIndex = index;
      this.saveFormState();
    }
  }





  //A (next) gombbal való léptetés a sectionok között
  goToNextSection(formGroup: FormGroup) {
    //ha hibás/üres valameylik input akkor nem enged tovább csak megjelelöli a hibát és kilép
    if (!formGroup.valid) {
      formGroup.markAllAsTouched();
      return; 
    }

    this.visitedSections.add(this.activeIndex);  
    const lastIndex = this.sections.length - 1; // lastIndex = 4

    //ha az utolsó szekción vagyunk bezárjuk az összeset
    if (this.activeIndex === lastIndex) {
      this.visitedSections.add(this.activeIndex);
      /*
      requestAnimationFrame - Nélküle, nem müködik rendesen az összes section bezárása funkció.
      Akkor használjuk, ha egy műveletet a következő újrarenderelési ciklusban szeretnénk végrehajtani — tehát amikor a DOM már frissült, de még nem rajzolódott újra a képernyőn.
      => a this.activeIndex = -1 és this.allSectionsClosed = true csak akkor hajtódik végre, amikor a DOM már teljesen friss ezáltal a UI változások láthatóan és megbízhatóan történnek meg.
      A következő render ciklus előtt közvetlenül, amikor a DOM már teljesen friss

      Tehát a requestAnimationFrame azt biztosítja, hogy egy művelet (pl. DOM módosítás) akkor fusson le, 
      amikor a böngésző épp újra fogja rajzolni a képernyőt – ez olyan, mintha megvárnánk, 
      hogy a színpad teljesen elő legyen készítve, mielőtt elindítjuk a következő jelenetet. 
      Így minden simábban, akadás nélkül történik.
      */
      requestAnimationFrame(() => {
        this.activeIndex = -1;
        this.allSectionsClosed = true;
        this.saveFormState();
      });
      return;
    }

    let nextIndex = this.activeIndex + 1;

    //ha talál olyan szekciót ami új vagy hibás akkor ott megáll
    while (nextIndex <= lastIndex) {
      const visited = this.visitedSections.has(nextIndex);
      const valid = this.isSectionValid(nextIndex);

      if (!visited || !valid) {
        break;
      }
      nextIndex++;
    }

    //ha nem találunk új vagy hibás szekciót akkor egyszerűen zárjuk be az adott szekciót
    if (nextIndex > lastIndex) {
      requestAnimationFrame(() => {
        this.activeIndex = -1;
        this.allSectionsClosed = true;
        this.saveFormState();
      });
      return;
    }

    requestAnimationFrame(() => {
      this.activeIndex = nextIndex;
      this.visitedSections.add(this.activeIndex);
      this.saveFormState(); // az új activeiNdex miatt
    });
  }





  closeAllSections() {
    this.allSectionsClosed = true;
  }




  
  isSectionValid(index: number): boolean {
    const sectionKey = this.sections[index]?.key;
    if (!sectionKey) return false;
    return this.addListingForm.get(sectionKey)?.valid ?? false;
  }





  getSectionIcon(index: number): string {
    if (this.activeIndex === index) {
      return 'icons/pencil.png';   // Éppen itt vagyunk
    }
    if (!this.visitedSections.has(index)) {
      return 'icons/padlock.png';  // Még nem jártunk itt
    }
    if (this.visitedSections.has(index)) {
      return this.isSectionValid(index) ? 'icons/check.png' : 'icons/warning.png';
    }
    return 'icons/padlock.png';  // Alapértelmezett fallback
  }





  isAllSectionsVisitedAndValid(): boolean {
    const totalSections = this.sections.length;
    const allVisited = this.visitedSections.size === totalSections;
    const allValid = [0, 1, 2, 3, 4].every(i => this.isSectionValid(i));
    return allVisited && allValid;
  }





  //kitöltött űrlapállapot elmentése
  private saveFormState(): void{
    if (!this.userData) return;

    const state: FormState = {
      activeIndex: this.activeIndex,
      sections: {}
    };

    this.sections.forEach((section, i) => {
      const group = this.addListingForm.get(section.key) as FormGroup;
      if(group) {
        const fields: { [key: string]: FieldState } = {};

        Object.keys(group.controls).forEach(fieldName => {
          const control = group.get(fieldName);
          if (!control) return;

          let fieldState: FieldState = {
            value: control.value,
            touched: control.touched,
          };

          fields[fieldName]= fieldState;
        })

        state.sections[section.key] = {
          visited: this.visitedSections.has(i) || this.activeIndex === i,
          fields: fields
        };
      }
    });
    
    this.formStateService.saveState(this.userData.uid, state);  
  }





  //automatikus mentés, minden változás után
  private setupLocalFormAutoSave(userId: string): void {
    this.addListingForm.valueChanges.subscribe(() => {
      if (this.isResetting) return; 
      this.saveFormState();
    });
  }





  //kitöltött form visszaállítása - inputba kapjuk meg az űrlap mentett állapotát
  private restoreFormState(state: FormState): void {
    
    this.activeIndex = state.activeIndex; 
    this.visitedSections = new Set<number>(); //kiürítjük, hogy aztán újratöltsük

    //Object.keys(obj): visszaadja egy objektum összes saját kulcsát (contact, address, area, description, price)
    for (const key of Object.keys(state.sections)) {
      const sectionState = state.sections[key];
      const group = this.addListingForm.get(key) as FormGroup;

      if (group && sectionState) {
        const values: any = {};
        // pl conatct => firstname, lastName, phone, hidePhone)
        for (const fieldName of Object.keys(sectionState.fields)) {
          const fieldState = sectionState.fields[fieldName]; // pl.: {value: Jenő, touched: true}
          values[fieldName] = fieldState.value;

          const control = group.get(fieldName); 
          if (control && fieldState.touched) {
            control.markAsTouched(); //újra "megérintettként" jelöljük => hibák megjelenjenek
          }
        }
        /*
        Ez a metódus a belül beállítja a mezők értékét, de csak azokra a mezőkre, amik szerepelnek a values objektumban.
        Ez a különbség a patchValue() és a setValue() között, A setvalue hibát dob, ha hiányzik valami mező a values objektumból.
        */
        group.patchValue(values);

        /*
        megkeressük, hogy a this.section tömbbe hanyadik indexen található az éppen vizsgált section
        A findIndex() metódus -1-et ad vissza, ha nem talál semmit.
        */ 
        const sectionIndex = this.sections.findIndex(s => s.key === key);
      
        if ((sectionState.visited || sectionIndex === this.activeIndex) && sectionIndex !== -1) {
          this.visitedSections.add(sectionIndex);
        }
      }
    }
  }





  async submitListing(): Promise<void>{
    if(this.addListingForm.invalid || !this.userData) return;

    if (this.isSubmitting) return;
    this.isSubmitting = true;

    try{
      const formValue = this.addListingForm.value;

      /*
      Omit<T, K> - utility type 
      Arra szolgál, hogy egy típusból eltávolítson bizonyos kulcsokat (property-ket).
      T — az eredeti típus, amiből kiindulsz (például egy interface).
      K — az eltávolítandó kulcs vagy kulcsok neve, egy string vagy string literal union (pl. 'id' vagy 'id' | 'userId').
      Visszaad egy új típust, ami ugyanaz mint T, csak nélkülözi azokat a kulcsokat, amiket megadtál, tehát azok hiányoznak belőle.
      */
      const apartment: Omit<Apartment, 'id' | 'userId' | 'createdAt' | 'updatedAt'> = {
        status: 'active',
        hidePhone: formValue.contact.hidePhone,
        address: {
          district: formValue.address.district,
          neighborhood: formValue.address.neighborhood,
          street: formValue.address.street,
          houseNumber: formValue.address.number,
          hideNumber: formValue.address.hideNumber,
        },
        price: formValue.price.price,
        roomCount: formValue.area.rooms,
        size: formValue.area.size,
        description: formValue.description.description,
      }

      await this.apartmentService.addApartment(apartment);
    
      await this.authService.updateUserContactInfo({
        name: {
          firstname: formValue.contact.firstName,
          lastname: formValue.contact.lastName
        },
        phoneNumber: formValue.contact.phone
      });

      //console.log('Before RESET visitedSections:', this.visitedSections);
      this.isResetting = true;

      this.formStateService.clearState();

      this.addListingForm.reset();

      this.visitedSections = new Set([0]);
      this.activeIndex = 0;
      this.allSectionsClosed = false;

      this.isResetting = false;
      //console.log('AFTER RESET visitedSections:', this.visitedSections);
      

    } catch (error){
        console.error('An error occurred while saving.', error);
    } finally{
        this.isSubmitting = false; 
    }
  }




  //getterek
  get contactGroup(): FormGroup {
    return this.addListingForm.get('contact') as FormGroup;
  }

  get addressGroup(): FormGroup {
    return this.addListingForm.get('address') as FormGroup;
  }

  get areaGroup(): FormGroup {
    return this.addListingForm.get('area') as FormGroup;
  }

  get descriptionGroup(): FormGroup {
    return this.addListingForm.get('description') as FormGroup;
  }

  get priceGroup(): FormGroup {
    return this.addListingForm.get('price') as FormGroup;
  }





  //modal ablak
  openInfoModal() {
    this.isInfoModalOpen = true;
  }
}
