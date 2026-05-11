import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MenuItem, MenuService } from '../../core/services/menu.service';
import { AuthService } from '../../core/services/auth.service';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  imports: [
    CommonModule,
    TranslateModule,
    RouterModule
  ],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss'
})
export class FooterComponent implements OnInit {
  menuItems: MenuItem[] = [];

  constructor(
    private authService: AuthService,
    private menuService: MenuService,
    private translate: TranslateService,
  ) {}



  ngOnInit() {
    this.user$.subscribe(user => {
      this.menuItems = this.menuService.getMenuItems(!!user);
    });
  }



  get user$() {
    return this.authService.user$;
  }

  get currentLang() {
    return this.translate.currentLang || 'hu';
  }

  switchLanguage(){
    this.menuService.switchLanguage();
  }
}
