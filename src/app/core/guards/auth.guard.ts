import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { map, take, tap } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';


@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): Observable<boolean> {
    return this.authService.user$.pipe(
      take(1), // csak 1 értéket veszünk (a user állapot)
      map(user => {
      if (!user) {
        this.router.navigate([{ outlets: { modal: ['auth'] } }]);
        return false;
      }
      return true;
    })
    );
  }
}