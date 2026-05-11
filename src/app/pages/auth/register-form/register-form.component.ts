import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SocialLoginComponent } from '../social-login/social-login.component';
import { CommonModule } from '@angular/common';

import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

import { PasswordsMatch } from '../../../shared/validators/passwords-match.validator';

import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { PasswordToggleComponent } from '../../../shared/ui/form/password-toggle/password-toggle.component';
import { AuthService } from '../../../core/services/auth.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-register-form',
  imports: [
    CommonModule,
    SocialLoginComponent,
    ReactiveFormsModule,
    PasswordToggleComponent,
    TranslateModule
],
  templateUrl: './register-form.component.html',
  styleUrl: './register-form.component.scss'
    
})
export class RegisterFormComponent   {
  @Output() loginClicked = new EventEmitter<void>();

  registerForm!: FormGroup;
  submitted = false;

  showPassword = false;
  showRePassword = false;

  firebaseError: string | null = null;

  constructor(
    private fb: FormBuilder, 
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
  ) {}


  ngOnInit(): void {

    this.registerForm = this.fb.nonNullable.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      repassword: ['', [Validators.required]],
    }, 
    { validators: [PasswordsMatch()] });

    //Előző hiba törlése, ha változik vaamelyik input értéke
    this.registerForm.valueChanges.subscribe(() => {
      this.firebaseError = null;  
    });

  }


  notifyParent(event: Event) {
    event.preventDefault(); // ne ugorjon fel az oldal
    this.loginClicked.emit();
  }

  async onSubmit(){
    this.firebaseError = null;
    this.submitted = true;

    if (this.registerForm.invalid) return;

    const {email, password} = this.registerForm.value;

    try {
      await this.authService.register(email, password);

      console.log('Sikeres regisztráció!');

      this.router.navigate(
        [{ outlets: { modal: null } }],
        { relativeTo: this.route.parent, queryParamsHandling: 'preserve' }
      );  
      
    } catch (error: any) {
      
      if (error.code === 'auth/email-already-in-use') {
        this.firebaseError = 'Ez az e-mail cím már használatban van.';
      } else if (error.code === 'auth/invalid-email') {
        this.firebaseError = 'Hibás e-mail formátum. Pl.: vki@example.com';
      } else {
        this.firebaseError = 'Ismeretlen hiba történt. Próbáld újra később.';
      }
    }

    
  }

  get email() {
    return this.registerForm.get('email');
  }

  get password() {
    return this.registerForm.get('password');
  }

  get repassword() {
    return this.registerForm.get('repassword');
  }



  onClose(): void {
  this.router.navigate(
    [{ outlets: { modal: null } }],
    { relativeTo: this.route.parent, queryParamsHandling: 'preserve' }
  );
}
}
