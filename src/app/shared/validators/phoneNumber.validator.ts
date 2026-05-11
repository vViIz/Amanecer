import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function phoneNumberValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (!value) return null;

    //const phoneRegex = /^\+36\d{9}$/;
    const phoneRegex = /^\+36(20|30|70)\d{7}$/;

    const valid = phoneRegex.test(value);
    return valid ? null : { invalidPhone: true };
  };
}