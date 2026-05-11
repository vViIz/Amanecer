import { Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, CanActivate, Router } from "@angular/router";
import { ApartmentService } from "../services/apartment.service";
import { AuthService } from "../services/auth.service";
import { combineLatest, map, Observable, take } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class OwnerGuard implements CanActivate {

  constructor(
    private apartmentService: ApartmentService,
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean> {

    const id = route.paramMap.get('id')!;

    return combineLatest([
      this.apartmentService.getApartmentById(id),
      this.authService.user$
    ]).pipe(
      take(1),
      map(([apartment, user]) => {

        if (!user) {
          this.router.navigate([{ outlets: { modal: ['auth'] } }]);
          return false;
        }

        if (!apartment || apartment.userId !== user.uid) {
          this.router.navigate(['/']);
          return false;
        }

        return true;
      })
    );
  }
}