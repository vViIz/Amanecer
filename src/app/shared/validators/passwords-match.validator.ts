import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';


export function PasswordsMatch(): ValidatorFn{
    return (group: AbstractControl): ValidationErrors | null => {
        const password = group.get('password')?.value;
        const repassword = group.get('repassword')?.value;

        return password === repassword ? null : { notMatching: true };
    };

}


/* 
type ValidatorFn = (control: AbstractControl) => ValidationErrors | null;
Ez egy típusdefiníció. 
Ez egy függvény, ami egy AbstractControl-t vár bemenetként (pl. FormControl, FormGroup, stb.).
És vagy visszaad egy hibát (ValidationErrors) vagy null-t, ha minden rendben van
*/

/*
abstract class AbstractControl<T = any> { ... }
Ez egy absztrakt osztály, amelyből mindhárom alapformátum származik: FormControl, FormGroup, FormArray.
Azért használunk AbstractControl-t, mert nem tudjuk előre, milyen típusú űrlapot fog validálni a függvény. Ez egy általánosítás.
*/

/*
export interface ValidationErrors { [key: string]: any; }
Ez egy objektum, ami a hibákat tartalmazza – kulcs-érték párok formájában.
Ha a validátor hibát talál, akkor ilyet kell visszaadni.
*/