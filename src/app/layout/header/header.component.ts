import { Component, ElementRef, HostListener, Input, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { HeaderMenuDesktopComponent } from "./header-menu-desktop/header-menu-desktop.component";
import { HeaderMenuMobileComponent } from "./header-menu-mobile/header-menu-mobile.component";
import { MenuItem, MenuService } from '../../core/services/menu.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    RouterModule,
    TranslateModule,
    CommonModule,
    HeaderMenuDesktopComponent,
    HeaderMenuMobileComponent
],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent implements OnInit {
  mobileMenuOpen = false;
  isMobileView = false;
  readonly mobileBreakpoint = 1000;
  menuItems: MenuItem[] = [];
  


  constructor(
    private authService: AuthService,
    private menuService: MenuService,
    private router: Router,
    private translate: TranslateService,
  ) {}




  ngOnInit() {
    this.isMobileView = window.innerWidth < this.mobileBreakpoint;

    /*
    this.user$
    Ez egy Observable, ami a felhasználói adatot tartalmazza.
    Ha a felhasználó be van jelentkezve akkor a user$ egy objektumot ad vissza (pl. {id: 1, name: 'Virág'}).
    Ha nincs bejelentkezve, akkor null vagy undefined.

    .subscribe(user => { ... })
    A .subscribe() metódus segítségével figyeljük az Observable-t.
    Minden alkalommal, amikor a felhasználói adat változik (pl. bejelentkezés, kijelentkezés), lefut a belső függvény (user => {...}).
    A user paraméter lesz maga az aktuális felhasználó adata vagy null.

    !!user
    Ez egy gyors mód a boolean konverzióra.
    user objektum = true, null vagy undefined = false.
    */
    this.user$.subscribe(user => {
      this.menuItems = this.menuService.getMenuItems(!!user);
    });

    //ha navigáció törtánt, azonnal zárjuk be  sidenavot
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.mobileMenuOpen = false; 
      }
    });
  }

  
  get user$() {
    return this.authService.user$;
  }

  get currentLang() {
    return this.translate.currentLang || 'hu';
  }





  logout(){
    this.mobileMenuOpen = false; 
    this.menuService.logout();
  }

  switchLanguage(){
    this.menuService.switchLanguage();
  }


  


  //Ha átméretezzük az abalakot nagyobbra, akkor állítsa vissza a desktop menü elrendezést és nyílván zárja be a sidenavot.
  @HostListener('window:resize')
  onResize() {
    this.isMobileView = window.innerWidth < this.mobileBreakpoint;

    if (window.innerWidth >= this.mobileBreakpoint && this.mobileMenuOpen) {
      this.mobileMenuOpen = false;
      document.body.style.overflow = 'auto';
    }
  }





  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
    document.body.style.overflow = this.mobileMenuOpen ? 'hidden' : 'auto';
  }

  closeSidebar(){
    this.mobileMenuOpen = false;
  }
}