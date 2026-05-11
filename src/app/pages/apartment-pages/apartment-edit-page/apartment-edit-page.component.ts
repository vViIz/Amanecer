import { Component } from '@angular/core';
import { ApartmentDetailsComponent } from '../apartment-details/apartment-details.component';
import { Observable, take } from 'rxjs';
import { Apartment } from '../../../core/models/Apartment';
import { ActivatedRoute } from '@angular/router';
import { ApartmentService } from '../../../core/services/apartment.service';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup } from '@angular/forms';
import { SpecialFloor } from '../../../core/models/enums/floor.enum';
import { SortOption } from '../../../core/models/SortOption';
import { ApartmentField } from '../apartment-ui.config';
import { Timestamp } from 'firebase/firestore';

@Component({
  selector: 'app-apartment-edit-page',
  imports: [
    ApartmentDetailsComponent,
    CommonModule
  ],
  templateUrl: './apartment-edit-page.component.html',
  styleUrl: './apartment-edit-page.component.scss'
})
export class ApartmentEditPageComponent {

 // apartment$!: Observable<Apartment | undefined>;
  
  apartment!: Apartment;
  form!: FormGroup;
  originalApartment!: Apartment;

  private booleanFields: (keyof Apartment)[] = [
    'furnished',
    'animalFriendly',
    'elevator',
    'balcony',
    'airConditioning',
    'energyEfficient',
    'barrierFree',
    'gardenConnection',
    'attic'
  ];

  constructor(
    private route: ActivatedRoute,
    private apartmentService: ApartmentService,
    private fb: FormBuilder
  ) {}

ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.initForm();

    this.apartmentService.getApartmentById(id)
      .pipe(take(1))
      .subscribe(apartment => {
        if (!apartment) return;

        this.originalApartment = apartment;
        this.apartment = apartment;

        const booleanPatched: any = {};

        for (const key of this.booleanFields) {
          const value = apartment[key];
          if (value === true) booleanPatched[key] = 'true';
          else if (value === false) booleanPatched[key] = 'false';
          else booleanPatched[key] = '';
        }

        this.form.patchValue({
          ...apartment,
          ...booleanPatched,
          address: apartment.address ?? {}
        });
      });
  }

  private initForm() {
    this.form = this.fb.group({

      address: this.fb.group({
        district: [''],
        neighborhood: [''],
        street: [''],
        houseNumber: [''],
        hideNumber: ['']
      }),

      price: [null],
      utilities: [null],
      commonCharges: [null],
      minimumRentalPeriod: [null],

      animalFriendly: [''],
      furnished: [''],

      size: [null],
      roomCount: [null],
      floor: [null],
      numberOfFloors: [null],
      balcony: [''],
      balconySize: [null],

      type: [''],
      condition: [''],
      view: [''],
      orientation: [''],
      parking: [''],
      bathroomLayout: [''],

      elevator: [''],
      airConditioning: [''],
      energyEfficient: [''],
      barrierFree: [''],
      gardenConnection: [''],
      attic: [''],

      description: [''],
      images: [[]]
    });
  }

 
  save() {

    const formValue = { ...this.form.value };

    // boolean string → boolean
    for (const key of this.booleanFields) {
      if (formValue[key] === 'true') formValue[key] = true;
      else if (formValue[key] === 'false') formValue[key] = false;
      else formValue[key] = undefined;
    }

    const updatedApartment: Apartment = {
      ...this.originalApartment,
      ...formValue,
      updatedAt: Timestamp.now()
    };

    this.apartmentService.updateApartment(updatedApartment);
  }

}
