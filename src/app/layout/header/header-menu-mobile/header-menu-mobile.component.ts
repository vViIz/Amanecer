import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { MenuItem } from '../../../core/services/menu.service';

@Component({
  selector: 'app-header-menu-mobile',
  imports: [
    TranslateModule, 
    CommonModule, 
    RouterModule
  ],
  templateUrl: './header-menu-mobile.component.html',
  styleUrl: './header-menu-mobile.component.scss'
})
export class HeaderMenuMobileComponent {
  @Input() menuItems: MenuItem[] = [];
  @Input() currentLang: string ='';
  @Output() switchLanguage = new EventEmitter<void>();
}
