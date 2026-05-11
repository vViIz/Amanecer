import { Component } from '@angular/core';
import { ApartmentDetailsComponent } from '../apartment-details/apartment-details.component';
import { Apartment } from '../../../core/models/Apartment';
import { combineLatest, map, Observable } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { ApartmentService } from '../../../core/services/apartment.service';
import { CommonModule } from '@angular/common';

import { Auth, authState } from '@angular/fire/auth';

@Component({
  selector: 'app-apartment-view-page',
  imports: [
    ApartmentDetailsComponent,
    CommonModule
  ],
  templateUrl: './apartment-view-page.component.html',
  styleUrl: './apartment-view-page.component.scss'
})
export class ApartmentViewPageComponent {

  apartment$!: Observable<Apartment | undefined>;
  canEdit$!: Observable<boolean>;

  constructor(
    private route: ActivatedRoute,
    private auth: Auth,
    private router: Router,
    private apartmentService: ApartmentService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.apartment$ = this.apartmentService.getApartmentById(id);

    const user$ = authState(this.auth);

    this.canEdit$ = combineLatest([this.apartment$, user$]).pipe(
      map(([apartment, user]) => {
        if (!apartment || !user) return false;
        return apartment.userId === user.uid;
      })
    );
  }

  goToEdit(id: string) {
    this.router.navigate(['/apartments', id, 'edit']);
  }

}
