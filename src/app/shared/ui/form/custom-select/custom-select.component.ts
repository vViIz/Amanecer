import { CommonModule } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { SortOption } from '../../../../core/models/SortOption';
import { TranslateModule } from '@ngx-translate/core';



@Component({
  selector: 'app-custom-select',
  imports: [CommonModule, TranslateModule],
  templateUrl: './custom-select.component.html',
  standalone: true,
  styleUrl: './custom-select.component.scss'
})
export class CustomSelectComponent {

  /*
  a dropdown elemei
  pl: [{value: 'basement', label: 'szuterén' }{value: '1', label: '1. emelet' }...]
  */
  @Input() options: SortOption[] = [];

  //az aktuálisan kiválasztott érték
  @Input() selectedValue: string = '';

  //opcionális UX feature (apartment component), index alapján scss varázslat
  @Input() highlightIndexes: number[] | null = null;

  // ha a szülő ad isOpent, akkor a szülő vezértli az irnyítást, egyébként saját maga
  // az advanced-filter.component.ts ad pl
  @Input() isOpen?: boolean;
  @Output() toggle = new EventEmitter<void>();


  @Output() selectedValueChange = new EventEmitter<string>();
  


  //ha nincs isOpen input, a komponens magától müködik (apartment komponens)
  private internalOpen = false;

 



  //két üzzemmód közötti váltás
  get open(): boolean {
    // a ?? b, ha a !== null && a !== undefined -> a, különben -> b
    return this.isOpen ?? this.internalOpen;
  }





  toggleDropdown() {
     if (this.isOpen !== undefined) {
      this.toggle.emit();
    } else {
      this.internalOpen = !this.internalOpen;
    }
  }





  selectOption(option: SortOption) {
    console.log('CLICK');
    this.selectedValue = option.value;
    this.selectedValueChange.emit(this.selectedValue);
    
    if (this.isOpen !== undefined) {
      this.toggle.emit(); // zárás szülőn keresztül
    } else {
      this.internalOpen = false;
    }
  }





  /*
  document:click
  hiba, mert ha pl egy olyan linkre kattintok, amiben használom event.stopPropagation()-t;
  akkor nem zárul be a custom-select. (openAdvnaced függvény, search.component.ts)
  A pointerdown egy modern, egységes bemeneti esemény, ami akkor fut le,
  amikor a felhasználó hozzáér valamivel a felülethez. (egér, érintés stb.)
  A lényeg a sorrendben van.
  pointerdown -> mousedown -> mouseup -> click -> pointerup

  A pointerdown hamarabb fut le, mint a click, mert már akkor elsül, amikor a felhasználó lenyomja az egeret / hozzáér a képernyőhöz,
  míg a click csak a teljes kattintási folyamat végén, ezért a pointerdown még akkor is lefut,
  amikor a click-et más kód már megállítja (stopPropagation).
  */
  @HostListener('document:pointerdown', ['$event'])
  clickOutside(event: Event) {
    if (!(event.target as HTMLElement).closest('.custom-select')) {
      if (this.isOpen === undefined) {
        this.internalOpen = false;
      }
    }
  }





  get selectedLabel(): string {
    const selectedOption = this.options.find(o => o.value === this.selectedValue);
    return selectedOption ? selectedOption.label : 'Válassz...';
  }
}
