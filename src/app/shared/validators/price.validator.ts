import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function priceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (value === null || value === undefined || value === '') {
      return null;  // Üres értéket nem kezelünk itt, mert azt más validator (pl. required) kezeli
    }

    const numericValue = Number(value.toString().replace(/\s/g, ''));

    if (isNaN(numericValue)) {
      return { invalidNumber: true };
    }

    if (numericValue < 1) {
      return { minOne: true };
    }

    if (numericValue > 999999999) {
      return { maxExceeded: true };
    }

    return null;  // Érvényes
  };
}