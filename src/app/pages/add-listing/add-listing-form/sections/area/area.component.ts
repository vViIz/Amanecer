import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { TranslateModule } from '@ngx-translate/core';
import { User } from '../../../../../core/models/User';


@Component({
  selector: 'app-area',
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './area.component.html',
  styleUrl: './area.component.scss',
  changeDetection: ChangeDetectionStrategy.Default 
})
export class AreaComponent {
  @Input() user!: User | null;
  @Input() group!: FormGroup;
  @Output() next = new EventEmitter<void>();

  areaInfoVisible = false;
  roomInfoVisible = false;

  onNext() {
    if (this.group.valid) {
      this.next.emit();
    } else {
      this.group.markAllAsTouched();
    }
  }





  //csak számok engedélyezése
  allowOnlyDigits(event: KeyboardEvent) {
    const allowedKeys = ['0','1','2','3','4','5','6','7','8','9'];
    if (!allowedKeys.includes(event.key)) {
      event.preventDefault();
    }
  }

  //tizedes számok és egész számok
  allowDecimal(event: KeyboardEvent) {
    const allowedChars = ['0','1','2','3','4','5','6','7','8','9','.'];
    if (!allowedChars.includes(event.key)) {
      event.preventDefault();
    }
  }





  // másolás-beillesztés védelem - csak számok
  blockNonIntegerPaste(event: ClipboardEvent) {
    const pasted = event.clipboardData?.getData('text') || '';
    if (!/^\d+$/.test(pasted)) {
      event.preventDefault();
    }
  }

  //másolás-beillesztés védelem - egész számok és tizedes számok
  blockInvalidDecimalPaste(event: ClipboardEvent) {
    const pasted = event.clipboardData?.getData('text') || '';
    if (!/^\d+(\.\d+)?$/.test(pasted)) {
      event.preventDefault();
    }
  }
}





/* 
!/^\d+(\.\d+)?$/.test(pasted)
Olyan szám, ami egész (pl. 12), vagy egész + tizedesrész (pl. 12.5).

! = nem
^ = string eleje
\d = egy számjegy (0–9)
+ = legalább egy darab \d karakter (ergo nem lehet üres)
$ = string vége
\. = pont karakter
? = opcionális
(...) = egy csoport

RegExp.prototype.test()
true-t ad vissza, ha a megadott szöveg illeszkedik a regexre
false-t, ha nem

*/