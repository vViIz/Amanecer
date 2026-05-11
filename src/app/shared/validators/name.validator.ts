import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function nameValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value?.trim();

     if (!value) return null;

    const onlyLetters = /^[A-Za-zÁ-úáéíóöőúüű\s]+$/.test(value);
    const isLongEnough = value.length >= 2;

    if (!onlyLetters || !isLongEnough) {
        return { invalidName: true };
    }

    return null;    
}