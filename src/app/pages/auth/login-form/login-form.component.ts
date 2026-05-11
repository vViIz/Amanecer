import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { SocialLoginComponent } from "../social-login/social-login.component";

import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { ActivatedRoute, Router } from '@angular/router';
import { PasswordToggleComponent } from '../../../shared/ui/form/password-toggle/password-toggle.component';
import { AuthService } from '../../../core/services/auth.service';
import { TranslateModule } from '@ngx-translate/core';


@Component({
  selector: 'app-login-form',
  imports: [
    CommonModule, 
    SocialLoginComponent, 
    PasswordToggleComponent,
    ReactiveFormsModule,
    TranslateModule
  ],
  templateUrl: './login-form.component.html',
  styleUrl: './login-form.component.scss',
})

export class LoginFormComponent implements OnInit {

  @Output() registerClicked = new EventEmitter<void>();

  loginForm!: FormGroup;
  
  showPassword = false;
  firebaseError: string | null = null;
  submitted = false;


  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    
  ){}

  ngOnInit(): void {
    
    this.loginForm = this.fb.nonNullable.group({
      emailLogin: ['', [Validators.required, Validators.email]],
      passwordLogin: ['', [Validators.required, Validators.minLength(8)]],
    });
  }

  notifyParent(event: Event) {
    event.preventDefault(); // ne ugorjon fel az oldal
    this.registerClicked.emit();
  }

  async onSubmit() {
    this.firebaseError = null;
    this.submitted = true;

    if (this.loginForm.invalid) return;

    const {emailLogin, passwordLogin} = this.loginForm.value;

    try{
      await this.authService.login(emailLogin, passwordLogin);

      console.log('Sikeres bejelentkezés!');

      this.router.navigate(
        [{ outlets: { modal: null } }],
        { relativeTo: this.route.parent, queryParamsHandling: 'preserve' }
      ); 

    } catch(error: any){
      /*
      firebase email enumeration protection miatt minden hiba => auth/invalid-credential
      Nem tudni az email vagy a jelszó a hibás, csak ha kikapcsoljuk ezt a védelmet.
      */
      this.firebaseError = 'Hibás email vagy jelszó.';
      
    }

    

  } 

  get email() {
    return this.loginForm.get('emailLogin');
  }

  get password() {
    return this.loginForm.get('passwordLogin');
  }



  onForgotPassword(): void {

      this.router.navigate(
        [{ outlets: { modal: ['forgot-password'] } }],
        { relativeTo: this.route.parent, queryParamsHandling: 'preserve' }
      ); 
  }


  onClose(): void {
  this.router.navigate(
    [{ outlets: { modal: null } }],
    { relativeTo: this.route.parent, queryParamsHandling: 'preserve' }
  );
}
}
