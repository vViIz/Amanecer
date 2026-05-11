import { Directive, HostListener } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  /*
  A @Directive({ selector: ... }) mezőben adod meg, hogy milyen néven legyen 
  használható a direktíva.
  Angular alapértelmezett prefixet javasol: app
  Angular Style Guide szerint a custom directive-eket / komponenseket 
  prefix-elni kell (app, ngx, my), hogy ne ütközzenek a HTML szabvány elemekkel.
  Figyelj rá, hogy minden custom directive-nek legyen prefix, különben 
  könnyen ütközhet HTML elemekkel vagy más könyvtárakkal.
  */
  selector: '[appNumericMax4]'
})
export class NumericMax4Directive {

  /* 
  A NgControl a Reactive Form kontrollt jelenti, így a direktívából elérheted 
  és módosíthatod a formControl értékét.
  */
  constructor(private control: NgControl) { }

  //minden alkalommal amikor a felhasználó gépel vagy másol lefut ez a függvény
  @HostListener('input', ['$event'])
  @HostListener('paste', ['$event'])
  onInputOrPaste(event: Event) {
    /*
    Az event.target a tényleges input HTML elemet jelenti.
    TypeScript miatt castoljuk HTMLInputElement-re, hogy tudjunk value-t olvasni/írni.
    */
    const input = event.target as HTMLInputElement;
    let value = input.value;

    // csak számjegyek, max 4 karakter
    value = value.replace(/\D/g, '').slice(0, 4);

    input.value = value;
    this.control.control?.setValue(value ? Number(value) : null, { emitEvent: false });

    /*
    this.control.control, ez maga a FormControl
    .setValue(value), Tehát a direktíva “tudja”, hogy melyik formControlhoz 
    tartozik az input, és tudja állítani az értékét.

    value ? Number(value) : null
    ha üres akkor null érték, ha nem üres akkor számként tároljuk

    { emitEvent: false}
    azt jelenti, hogy a direktíva által programból beállított formControl 
    érték nem indítja el a valueChanges eseményt, így elkerülhető a végtelen ciklus.

    Mivel nálam a direktíva hostlistenerekhez van kötve, ha fel is vagyok iratkozva a 
    komponesben a valueChangre-re és ott módósítom a formContol értékeket, akkkor se esnék
    belevégtelen ciklusba, hiszen az nem felhasználói eseemény. 
    Tehát nem feltétlenül szükséges, de biztonságosabb vele. 
    */
  }
}



/*
Mi a direktíva?
Az Angularban a direktíva egy “viselkedés hozzáadása” egy HTML elemhez.
Nem hoz létre új DOM elemet (mint a komponens), hanem módosítja 
vagy figyeli a meglévő elemeket.
Típusai:
Attribute (attribútum) direktíva: Pl. numericMax4 – figyeli a beírást, tisztítja az értéket
Structural (struktúrális) direktíva: Pl. *ngIf, *ngFor – változtatja a DOM struktúrát
Rj: ops.
*/