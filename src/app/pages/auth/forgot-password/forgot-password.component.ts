import { Component } from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { ActivatedRoute, Router } from '@angular/router';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { AuthService } from '../../../core/services/auth.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-forgot-password',
  imports: [
    ModalComponent, 
    CommonModule,
    ReactiveFormsModule,
    TranslateModule
  ],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss',
  standalone: true
})
export class ForgotPasswordComponent {

  submitted = false;
  message: string | null = null;
  error: string | null = null;

  formGroup = new FormGroup({
  email: new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email]
  })
});
  

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ){}

  ngOnInit(): void {

    this.formGroup.valueChanges.subscribe(() => {
      this.submitted = false;
      this.message = null;
      this.error = null;
    });
  }

  async onSubmit() {
    this.submitted = true;
    if (this.formGroup.invalid) return;

    try {
      const email = this.formGroup.value.email!;
      await this.authService.resetPassword(email);
      
      this.message = 'Ha az e-mail cím szerepel a rendszerben, elküldtük a visszaállító levelet.';
      this.error = null;

    } catch (err: any) {
      
      this.message = null;
      this.error = 'Hiba történt. Ellenőrizd az e-mail címet, vagy próbáld újra később.';
    }
  }

    close() {
    this.router.navigate(
      [{ outlets: { modal: null } }],
      { relativeTo: this.route.parent, queryParamsHandling: 'preserve' }
    );
  }

  goToLoginModal() {
  this.router.navigate(
    [{ outlets: { modal: ['auth'] } }],
    { relativeTo: this.route.parent, queryParamsHandling: 'preserve' }
  );
}



  get email() {
    return this.formGroup.get('email');
  }

}
