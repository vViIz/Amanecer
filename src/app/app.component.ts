import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Router, NavigationStart, NavigationEnd, NavigationCancel, NavigationError } from '@angular/router';

import { CommonModule } from '@angular/common';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { TranslateModule } from '@ngx-translate/core';
import { HeaderComponent } from './layout/header/header.component';
import { LoaderComponent } from './shared/ui/loader/loader.component';
import { FooterComponent } from './layout/footer/footer.component';



@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    HeaderComponent,
    LoaderComponent,
    CommonModule,
    FooterComponent,
    TranslateModule,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  standalone: true,
})
export class AppComponent {
  title = 'flat';

  /*

  loading = false;
private loaderTimeout: any;

  constructor(private router: Router) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        // Azonnal mutatjuk a loadert
        this.loading = true;
      } else if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        // Legalább 300ms-ig maradjon fent a loader
        clearTimeout(this.loaderTimeout);
        this.loaderTimeout = setTimeout(() => {
          this.loading = false;
        }, 300); // <- minimális megjelenési idő
      }
    });
  }*/


  constructor(private router: Router) { }

  ngOnInit(): void {

    // minden route váltásnál reseteljük a scroll state-et
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.fixScroll();
      }
    });

    // fallback (random bug ellen)
    setInterval(() => {
      this.fixScroll();
    }, 1500);
  }

  private fixScroll() {
    const body = document.body;

    body.style.overflow = 'auto';
    body.style.position = 'static';

    body.classList.remove('modal-open');
  }


}
