import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function houseNumberValidator(maxLength = 6): ValidatorFn {

    const regex = /^[1-9][0-9]*(?:[./-][0-9A-Za-z]+)*$/;

    return (control: AbstractControl): ValidationErrors | null => {
        const value = control.value;

        if (!value) return null; // üres értékre ne jelezzen hibát

        const trimmed = value.trim();

        /*if (trimmed.length > maxLength) {
            return {
                houseNumberTooLong: {
                  message: `Maximum ${maxLength} karakter engedélyezett.`
                }
            };
        }*/

        if (!regex.test(trimmed)) {
            return {
                invalidHouseNumber: true
                
                /*{
                    message: 'Kérjük, valós házszámot adj meg. Használható karakterek: számok (1–9), pont (.), kötőjel (-), per jel (/).'
                }*/
            };
        }
        return null;
    };
}