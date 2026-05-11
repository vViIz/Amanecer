import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-price',
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './price.component.html',
  styleUrl: './price.component.scss',
  changeDetection: ChangeDetectionStrategy.Default 
})
export class PriceComponent implements OnInit, OnDestroy{

  @Input() group!: FormGroup;
  @Output() next = new EventEmitter<void>();

  formattedPrice: string = '';
  private lastRawValue: string = '';

  private langChangeSub!: Subscription; //translate.instant(...) nem frissül nyelvváltáskor


  constructor(private translate: TranslateService){}

  ngOnInit(): void {
    const priceControl = this.group.get('price');
    if (!priceControl) return;

    priceControl.valueChanges.subscribe((value:string | null) => {
      /*
      \D → nem szám karakter (ellentéte: \d, ami a számjegy)
      g → global flag, tehát az összes illeszkedő karaktert lecseréli (nem csak az elsőt)
      Ebben az esetben a szóközöket törli. 23 123 123 -> 23123123
      */
      //const raw = value.replace(/\D/g, '').replace(/^0+/, '');;
      const raw = (value ?? '').replace(/\D/g, '').replace(/^0+/, '');

      if (raw === this.lastRawValue) return;
      this.lastRawValue = raw;

      // Ha üres az input, akkor is frissítsük a megjelenített árat
      if (raw === '') {
        this.updateFormattedPrice(0);
        return;
      }

      // Átalakítás háromjegyenként tagolt stringgé (szóközökkel)
      const formattedInput = raw.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      priceControl.setValue(formattedInput, { emitEvent: false });

      // Formázott ár megjelenítése szövegként
      const numeric = Number(raw);
      this.updateFormattedPrice(numeric);
    });


    //amikor localstorage-ból töltjük be az adatot => nem változik az érték (nincs valueChange)
    const initialValue = priceControl.value ?? '';
    const raw = initialValue.toString().replace(/\D/g, '');
    const numeric = Number(raw);
    this.updateFormattedPrice(numeric);
    this.lastRawValue = raw;
    
    /*
    Feliratkozunk a ngx-translate onLangChange eseményére, ami akkor fut le, amikor a felhasználó nyelvet vált az alkalmazásban.
    Ez azért fontos, mert a fordított szövegek (translate.instant(...)) nem frissülnek automatikusan nyelvváltáskor, ha egyszer már le lettek kérdezve.
    TEhát a nyelvváltás után újra kell generálni a formázott árat a megváltozott nyelvi szövegek alapján.
    */
    this.langChangeSub = this.translate.onLangChange.subscribe(() => {
      const numeric = Number(this.lastRawValue || 0);
      this.updateFormattedPrice(numeric);
    });
  }


  


  updateFormattedPrice(value: number) {
    this.formattedPrice = this.formatPrice(value);
  }





  // az ár szöveg formázása | pl: 1,23 millió Ft/hó
  formatPrice(value: number): string {
    const huf = this.translate.instant('HUF');
    const month = this.translate.instant('MONTH');

    if (!value) return `0 ${huf}/${month}.`;

    // pl.: 104 Ft/hó
    if (value < 10_000) {
      return `${value} ${huf}/${month}.`;
    }

    const units = [
      { threshold: 1_000_000_000_000, label: this.translate.instant("QUADRILLION") },
      { threshold: 1_000_000_000, label: this.translate.instant("BILLION") },
      { threshold: 1_000_000, label: this.translate.instant("MILLION") },
      { threshold: 1_000, label: this.translate.instant("THOUSAND") },
    ];

    for (const unit of units) {
      if (value >= unit.threshold) {
        const divided = value / unit.threshold;

        const formatted = Number.isInteger(divided)
          ? divided.toString()
          : divided.toFixed(2).replace('.', ',');

        return `${formatted} ${unit.label} ${huf}/${month}.`;
      }
    }

    return `${value} ${huf}/${month}.`;
  }




  //csak számok engedélyezése
  allowOnlyDigits(event: KeyboardEvent) {
    const allowedKeys = ['0','1','2','3','4','5','6','7','8','9'];
    if (!allowedKeys.includes(event.key)) {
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





  onNext() {   
    this.next.emit();
  }

  ngOnDestroy(): void {
    this.langChangeSub?.unsubscribe();
  }
}
