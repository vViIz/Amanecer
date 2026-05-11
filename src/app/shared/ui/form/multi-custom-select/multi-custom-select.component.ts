import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { trigger, style, transition, animate } from '@angular/animations';

@Component({
  selector: 'app-multi-custom-select',
  imports: [
    CommonModule, // *ngIf, *ngFor
    TranslateModule 
  ],
  templateUrl: './multi-custom-select.component.html',
  styleUrl: './multi-custom-select.component.scss',
  animations: [
    trigger('dropdownAnimation', [
      transition(':enter', [
        style({ height: '0px', opacity: 0 }),
        animate('300ms ease-out', style({ height: '*', opacity: 1 }))
      ]),
      transition(':leave', [
        animate('300ms ease-in', style({ height: '0px', opacity: 0 }))
      ])
    ])
  ]
})

export class MultiCustomSelectComponent {

  // típus, állapot, kilátás, tájolás, parkolás, fürdőszoba elrendezés
  @Input() label!: string; 

  // kapunk egy tömböt ami objektumokat tárol pl: [{ value: 'separate', labelKey: 'BATHROOM_TYPE.separate' }{...}{...}]
  @Input() options!: { value: any; labelKey: string}[];

  //kapunk egy tömböt, ami a kiválasztott elemeket tárolja
  @Input() selectedValues: string[] = ['any'];

  // a szülő kontrollálja, alapállapotban zárva, html-be szüksges
  @Input() isOpen = false;

  // jelezzük a szülő komponens felé, ha változik a kiválasztott érték
  @Output() selectedValuesChange = new EventEmitter<any[]>();
  @Output() toggle = new EventEmitter<void>();
  




  // ha a az any checkboxra kattintunk, minden más unselected
  toggleAny() {
    this.selectedValues = ['any']; 
    this.selectedValuesChange.emit(this.selectedValues);
  }




  // Ha bármelyik másik checkboxre kattintunk, ami nem ANY
  toggleOption(option: { value: any }) {

    // eltávolítja az any-t a tömbből, mert az nem lehet egyszerre más opcióval
    let newSelected = this.selectedValues.filter(v => v !== 'any');

    if (newSelected.includes(option.value)) {
      // ha már benne van (olyan kaatinunk ami már checked volt) → töröljük
      newSelected = newSelected.filter(v => v !== option.value);

    } else {
      // ha nincs benne → hozzáadjuk
      newSelected.push(option.value);
    }

    // ha nincs semmi kiválasztva, állítsuk vissza az anyt (pl ha egy elem ki volt jelölve, de mi leszedtünk a jelölést)
    if (newSelected.length === 0) {
      newSelected = ['any'];
    }

    this.selectedValues = [...newSelected]; // új tömb, change detection miatt fontos
    this.selectedValuesChange.emit(this.selectedValues);
  }





  // a kiválasztott értékek megjelenítése label-ként (html: további bontás egy/több kiválasztott elemre)
  get selectedValuesLabels(): string[] {
    if (this.selectedValues.length === 1 && this.selectedValues[0] === 'any') {
      return ['ANY']; 
    }

    //kiválasztjuk azokat az opciókat, amik benne vannak a SelectedValues-ben és visszaadjuk a labelKey-eket
    return this.options
      .filter(o => this.selectedValues.includes(o.value))
      .map(o => o.labelKey);
  }





  // dropdown nyitás/zárás jelezve a szülőnek
  toggleDropdown() {
    this.toggle.emit();
  }




  // chekbox állapot, a függvény  olya paramétert vár, ami legalább tartalmaz egy value nev mezőt, nem érdeli mi van még benne
  isSelected(option: { value: any }) {
    return this.selectedValues.includes(option.value);
  }
}