import { Component, Input, OnInit } from '@angular/core';

import { CommonModule } from '@angular/common';

import { firstValueFrom, Observable } from 'rxjs';
import { ModalComponent } from '../modal/modal.component';
import { Router } from '@angular/router';
import { Apartment } from '../../../core/models/Apartment';

import { AuthService } from '../../../core/services/auth.service';
import { FavoriteService } from '../../../core/services/favorite.service';
import { User } from '../../../core/models/User';
import { TranslateModule } from '@ngx-translate/core';


@Component({
  selector: 'app-apartment-card',
  imports: [CommonModule, ModalComponent, TranslateModule],
  templateUrl: './apartment-card.component.html',
  styleUrl: './apartment-card.component.scss'
})
export class ApartmentCardComponent implements OnInit {

  @Input() apartment!: Apartment;
  isFavorite = false;
  animate = false;
  user$: Observable<User | null>;

  //isInfoModalOpen = false;



  constructor(
    private authService: AuthService,
    private router: Router,
    private favoriteService: FavoriteService
  ) {
    this.user$ = this.authService.user$;
  }

  async ngOnInit() {
    const user = await firstValueFrom(this.user$);
    if (!user) return;

    this.favoriteService.getFavorites(user.uid).subscribe(favorites => {
      // Ha még nincs dokumentum, vagy nincs apartmentIds mező, használjunk üres tömböt
      const apartmentIds = favorites?.apartmentIds ?? [];
      this.isFavorite = apartmentIds.includes(this.apartment.id);
    });
  }



  async toggleHeart(event: MouseEvent) {
    event.stopPropagation();

    const user = await firstValueFrom(this.user$);
    if (!user) {
      this.router.navigate([{ outlets: { modal: ['auth'] } }]);
      return;
    }

    this.isFavorite = !this.isFavorite;
    this.animate = true;

    if (this.isFavorite) {
      await this.favoriteService.addFavorite(user.uid, this.apartment.id);
    } else {
      await this.favoriteService.removeFavorite(user.uid, this.apartment.id);
    }
  }


  goToDetails(apartment: Apartment) {
    this.router.navigate(['/apartments', apartment.id]);
  }

}
