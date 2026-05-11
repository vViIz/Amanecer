import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from './auth.service';
import { FormStateService } from './form-state.service';
import { Router } from '@angular/router';


export interface MenuItem {
  label: string;
  path?: string;           
  action?: 'logout' | 'switchLanguage' | 'toggleDropdown';  
  outlet?: any;
  children?: MenuItem[];   
}


@Injectable({
  providedIn: 'root'
})
export class MenuService {

  constructor(
    private translate: TranslateService,
    private authService: AuthService,
    private router: Router,
    private formStateService: FormStateService,
  ) { }





  getMenuItems(isLoggedIn: boolean): MenuItem[]{
    const homeAndAparatment: MenuItem[] = [
      {label: 'MENU_ITEMS.HOME', path:'/home'},
      {label: 'MENU_ITEMS.RENTAL_APARTMENTS', path:'/apartments'},
    ];

    const authSection: MenuItem[] = isLoggedIn ? 
      [{
        label: 'MENU_ITEMS.PROFILE', children: [
         /* { label: 'MENU_ITEMS.FAVORITES', path: '/favorites' },
          { label: 'MENU_ITEMS.MESSAGES', path: '/messages' },
          { label: 'MENU_ITEMS.SETTINGS', path: '/settings' },
          { label: 'MENU_ITEMS.MY_LISTINGS', path: '/my-listings' },*/
          { label: 'MENU_ITEMS.LOGOUT', action: 'logout' },
        ]
      }]
      :
      [{label: 'MENU_ITEMS.LOGIN', outlet: {outlets: {modal: ['auth']}}}];


    const langAndPost: MenuItem[] = [
      { label: this.currentLang, action: 'switchLanguage' },
      { label: 'MENU_ITEMS.POST_LISTING', path: '/add-listing-new' },
    ];

    return [...homeAndAparatment, ...authSection, ...langAndPost];
  }

  


  
  get currentLang(): string {
    return this.translate.currentLang || 'hu';
  }

  switchLanguage() {
    const current = this.currentLang; 
    const next = current === 'hu' ? 'en' : 'hu'; 
    this.translate.use(next); 
  }

  async logout(): Promise<void> {
    //kiejkentkezésnél töröljük localstorageből az adatokat amik hirdetésfeladára kattintva jönnek létre. 
    this.formStateService.clearState();
    await this.authService.logout(); 
    this.router.navigate(['/home']); 
  }
}