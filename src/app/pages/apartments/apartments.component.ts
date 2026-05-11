import { Component, OnInit } from '@angular/core';

import { map, Observable, of, take } from 'rxjs';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SearchComponent } from './search/search.component';
import { ApartmentCardComponent } from '../../shared/ui/apartment-card/apartment-card.component';
import { CustomSelectComponent } from '../../shared/ui/form/custom-select/custom-select.component';
import { PaginatorComponent } from '../../shared/ui/paginator/paginator.component';
import { Apartment } from '../../core/models/Apartment';
import { SortOption } from '../../core/models/SortOption';
import { ApartmentService } from '../../core/services/apartment.service';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-apartments',
  imports: [
    SearchComponent,
    ApartmentCardComponent,
    CommonModule,
    FormsModule,
    CustomSelectComponent,
    PaginatorComponent,
    TranslateModule,
  ],
  templateUrl: './apartments.component.html',
  styleUrl: './apartments.component.scss',
  standalone: true,
})
export class ApartmentsComponent implements OnInit {
  apartments$!: Observable<Apartment[]>;

  allApartments: Apartment[] = [];
  displayedApartments$!: Observable<Apartment[]>;

  sortOptions: SortOption[] = [
    { label: 'APARTMENTS_COMPONENT.ORDER.DEFAULT', value: 'default' },
    { label: 'APARTMENTS_COMPONENT.ORDER.PRICE_ASC', value: 'priceAsc' },
    { label: 'APARTMENTS_COMPONENT.ORDER.PRICE_DESC', value: 'priceDesc' },
    { label: 'APARTMENTS_COMPONENT.ORDER.AREA_ASC', value: 'areaAsc' },
    { label: 'APARTMENTS_COMPONENT.ORDER.AREA_DESC', value: 'areaDesc' },
    { label: 'APARTMENTS_COMPONENT.ORDER.ROOM_ASC', value: 'roomsAsc' },
    { label: 'APARTMENTS_COMPONENT.ORDER.ROOM_DESC', value: 'roomsDesc' },
    { label: 'APARTMENTS_COMPONENT.ORDER.SQM_PRICE_ASC', value: 'sqmPriceAsc' },
    {
      label: 'APARTMENTS_COMPONENT.ORDER.SQM_PRICE_DESC',
      value: 'sqmPriceDesc',
    },
  ];

  selectedSort = this.sortOptions[0].value;

  totalPages = 0;
  apartmentsPerPage = 12;
  currentPage = 1;

  isMobile = false;

  constructor(
    private apartmentService: ApartmentService,
    private route: ActivatedRoute,
  ) {}

  ngOnInit() {
    this.apartmentService.results$
      .pipe(
        map((apartments) => this.sortApartments(apartments, this.selectedSort)),
      )
      .subscribe((apartments) => {
        this.allApartments = apartments;
        this.totalPages = Math.ceil(
          this.allApartments.length / this.apartmentsPerPage,
        );
        this.updateDisplayedApartments();
      });

    this.checkScreenSize();
    window.addEventListener('resize', () => this.checkScreenSize());
  }

  checkScreenSize() {
    this.isMobile = window.innerWidth <= 768;
  }

  applySort(criteria: string) {
    this.selectedSort = criteria;
    this.allApartments = this.sortApartments(this.allApartments, criteria);
    this.currentPage = 1; // opcionális: vissza az első oldalra
    this.updateDisplayedApartments();
  }

  private sortApartments(
    apartments: Apartment[],
    criteria: string,
  ): Apartment[] {
    const toNumber = (val: string | number) =>
      typeof val === 'string' ? parseFloat(val.replace(/\D/g, '')) : val;

    switch (criteria) {
      case 'priceAsc':
        return [...apartments].sort(
          (a, b) => toNumber(a.price) - toNumber(b.price),
        );
      case 'priceDesc':
        return [...apartments].sort(
          (a, b) => toNumber(b.price) - toNumber(a.price),
        );
      case 'areaAsc':
        return [...apartments].sort((a, b) => a.size - b.size);
      case 'areaDesc':
        return [...apartments].sort((a, b) => b.size - a.size);
      case 'roomsAsc':
        return [...apartments].sort((a, b) => a.roomCount - b.roomCount);
      case 'roomsDesc':
        return [...apartments].sort((a, b) => b.roomCount - a.roomCount);
      case 'sqmPriceAsc':
        return [...apartments].sort(
          (a, b) => toNumber(a.price) / a.size - toNumber(b.price) / b.size,
        );
      case 'sqmPriceDesc':
        return [...apartments].sort(
          (a, b) => toNumber(b.price) / b.size - toNumber(a.price) / a.size,
        );
      default:
        return apartments; // alap rendezés
    }
  }

  goToPage(page: number) {
    this.currentPage = page;
    this.updateDisplayedApartments();

    const topElement = document.querySelector('.container');
    if (topElement) {
      topElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  updateDisplayedApartments() {
    const start = (this.currentPage - 1) * this.apartmentsPerPage;
    const end = start + this.apartmentsPerPage;
    this.displayedApartments$ = of(this.allApartments.slice(start, end));
  }
}
