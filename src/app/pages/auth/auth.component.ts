import { Component, ElementRef, ViewChild, ViewEncapsulation } from '@angular/core';

import { CommonModule } from '@angular/common';
import { LoginFormComponent } from "./login-form/login-form.component";
import { RegisterFormComponent } from "./register-form/register-form.component";
import { BreakpointObserver } from '@angular/cdk/layout';
import { ModalComponent } from '../../shared/ui/modal/modal.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-auth',
  imports: [ModalComponent, CommonModule, LoginFormComponent, RegisterFormComponent, TranslateModule],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.scss',
  encapsulation: ViewEncapsulation.None, 
  /*
  encapsulation: ViewEncapsulation.None 
  Az Angular minden komponenshez külön szabja meg a kapszulázást (Emulated, None vagy ShadowDom).
  ViewEncapsulation.None-ot beállítva egy komponens stílusai globálissá válnak, így hatnak a komponens gyerekeire is (mivel azok a DOM-ban a komponens alatt vannak).
  Viszont ez a nem öröklődik a gyerek komponensekre, tehát azok továbbra is kapszulázottak maradnak, ha nincs ott is külön kikapcsolva az encapsulation.
  Ez a megközelítés tipikusan akkor jó, ha egy szülőkomponens stílusait szeretnéd globálisan alkalmazni, de a gyerek komponensek saját stílusait izoláltan szeretnéd tartani.
  */
})

export class AuthComponent {
  @ViewChild('container') container!: ElementRef;
  
  isSignInActive = true; 
  isMobile: boolean = false;

  constructor(private breakpointObserver: BreakpointObserver) {}

  ngOnInit() {
  this.breakpointObserver
    .observe(['(max-width: 768px)'])
    .subscribe(result => {
      this.isMobile = result.matches;
    });
}

  signIn() {
    this.container.nativeElement.classList.remove('right-panel-active'); 
    this.isSignInActive = !this.isSignInActive;
  }

  signUp() {
    this.container.nativeElement.classList.add('right-panel-active');
    this.isSignInActive = !this.isSignInActive;
  }

  

}
