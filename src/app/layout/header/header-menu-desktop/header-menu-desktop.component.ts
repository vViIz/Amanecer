import { Component, ElementRef, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';

import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MenuItem, MenuService } from '../../../core/services/menu.service';

@Component({
  selector: 'app-header-menu-desktop',
  imports: [TranslateModule, CommonModule, RouterModule ],
  templateUrl: './header-menu-desktop.component.html',
  styleUrl: './header-menu-desktop.component.scss'
})
export class HeaderMenuDesktopComponent {
  @ViewChild('dropdown') dropdown!: ElementRef;
  @ViewChild('profileMenu') profileMenu!: ElementRef;
  dropdownOpen = false;

  @Input() menuItems: MenuItem[] = [];
  @Input() currentLang: string ='';
  @Output() logout = new EventEmitter<void>();
  @Output() switchLanguage = new EventEmitter<void>();

  
  onAction(action: string){
    if(action === 'logout') this.logout.emit();
    if(action === 'switchLanguage') this.switchLanguage.emit();
  }
  




  /*
  if (this.dropdownOpen && this.dropdown && !this.dropdown.nativeElement.contains(event.target)) {
    this.dropdownOpen = false;
  }
  Ez azért nem elég, mert nem figyeli azt a lehetőséget, hogy a menuitemre kattintunk, lefut a toggleDropdown, 
  elméletíleg le nyílik a menü, csakhogy közben lefut a clickOutside is ami meg bezárja, ergo nem történik semmi. 
  Tehát a menuitemre kattintást is úgy érzékeli, mintha bárhova máshova kattintanánk a dokumentumban.
  Szóval meg kell adnunk feltételként, hogy ha a dropdownra vagy a menuitmre kattintunk akkor ne zárja be azt és meg van oldva a probléma! 
  */ 
  @HostListener('document:click', ['$event'])
  clickOutside(event: Event) {
    if (this.dropdownOpen &&
      this.dropdown &&
      this.profileMenu &&
      !this.dropdown.nativeElement.contains(event.target) &&
      !this.profileMenu.nativeElement.contains(event.target)) {
    this.dropdownOpen = false;
  }
  }





  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }
}
