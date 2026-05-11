import {  AfterViewChecked, AfterViewInit, ChangeDetectorRef, Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ScrollRevealDirective } from '../../shared/directives/scroll-reveal.directive';
import { CommonModule } from '@angular/common';
import { CountUpDirective } from '../../shared/directives/count-up.directive';
import { ApartmentCardComponent } from '../../shared/ui/apartment-card/apartment-card.component';
import { Apartment } from '../../core/models/Apartment';
import { ApartmentService } from '../../core/services/apartment.service';
import { RouterModule } from '@angular/router';

import Swiper from 'swiper';
//import Navigation from 'swiper/modules/navigation/navigation';
import { Navigation} from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';




@Component({
  selector: 'app-home',
  standalone: true,   
  imports: [
    TranslateModule,
    CommonModule, //*ngIf, *ngFor ....
    CountUpDirective,
    ApartmentCardComponent,
    ScrollRevealDirective,
    RouterModule // routerLink
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA], 
  /*
  Amúgy arra jó, hogy ezáltal tudom használni html-ben a <swiper-conatiner> és 
  <swiper-slide> tag-eket. CUSTOM_ELEMENTS_SCHEMA ez jelzi az angularnak, 
  hogy a template-ben custom HTML elmeket is használhatsz.
  Már ha müködne, de nem müködik, szóval vanilla swiper kell nekem
  */
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit, AfterViewInit {
  latestApartments: Apartment[] = [];

  /*
  @ViewChild segítségével egy template-ben lévő DOM elemet kérünk le a komponensből.
  A static opció azt szabályozza, MIKOR legyen elérhető ez az elem.

  static: true
  Az elem már az ngOnInit() előtt elérhető.
  Csak akkor használd, ha az elem mindig jelen van a DOM-ban.
  Nincs *ngIf, *ngFor, feltételes renderelés.

  static: false
  Az elem csak az ngAfterViewInit() után érhető el.
  Akkor kell, ha az elem Angular által renderelődik.
  Vagy külső JS library (pl. Swiper) használja.
  Angular 9+ óta a default érték static: false,tehát technikailag el is hagyható.

  Jelen helyzetben Swiper DOM-ja Angular által és aszinkron adatokból épül fel,
  ezért meg kell várni a teljes view renderelést (ngAfterViewInit).
  */
  @ViewChild('swiperContainer', { static: false }) swiperEl!: ElementRef;
  swiper!: Swiper;
  leftDisabled = true;
  rightDisabled = true;

  stepIds = ['ONE', 'TWO', 'THREE', 'FOUR'];

  stats = [
    {
      value: 15, 
      label: "HOME_PAGE.SECOND_SECTION.STAT.ONE", 
      unit: 'HOME_PAGE.SECOND_SECTION.STAT.ONE_UNIT',
      desc: "HOME_PAGE.SECOND_SECTION.STAT.ONE_DESC",
      img: "/icons/calendar.png"
    },
    {
      value: 98, 
      label: "HOME_PAGE.SECOND_SECTION.STAT.TWO", 
      unit: '%',
       desc: "HOME_PAGE.SECOND_SECTION.STAT.TWO_DESC",
       img: "/icons/diamond.png"
      },
    {
      value: 70, 
      label: "HOME_PAGE.SECOND_SECTION.STAT.THREE", 
      unit: '+',
       desc: "HOME_PAGE.SECOND_SECTION.STAT.THREE_DESC",
       img: "/icons/apartment.png"
    },
  ];


  
  constructor(
    private apartmentService: ApartmentService,
    private cd: ChangeDetectorRef
  ){}





  ngOnInit(): void {
      this.apartmentService.getLatestApartments().subscribe(a => {
      this.latestApartments = a;

      /*
      Swiper library és async adat kapcsolata miatt kell.
      A Swiper egy külső JS library, nem figyeli az Angular DOM változásait.
      Ha a slide-ok async adatokból jönnek (pl. Firestore), akkor a Swiper nem frissül automatikusan.
      
      Lehetőségek: setTimeout, ngAfterViewChecked, ChangeDetectorRef.
      Az első gykorlatban müködik, de elméletben nem támogatott.
      A második nem müködik ha templatben van state-bound változó (disabled nyílak).
      Tehát marad a ChangeDetectorRef. Rj: ops.
      */
      this.cd.detectChanges();
      this.swiper.update();
      this.updateNavigationState();
    });
  }





  /*
  Ez a lifecycle hook az Angular-ban, akkor fut le, amikor a komponens template-je 
  már a DOM-ban van. Ezért itt biztonságosan tudjuk inicializálni a Swiper-t,
  mert már létezik a swiperEl elem a DOM-ban. 
  DE még az async adatok nincsenek meg! A latestApartment üres. detectChange() + swiper.update!!!

  on: egy objektum, ahol kulcs az esemény neve, érték pedig a callback függvény, ami lefut, 
  ha az esemény bekövetkezik.
  Itt a kulcs: slideChange → ez a Swiper esemény, ami minden slide váltásnál lefut.
  A függvény (() => { ... }) pedig azt csinálja, amit szeretnél (pl. frissíti a nyilakat).

  További események pédául:
  slideChange = slide váltás
  reachBeginning = az els slide-nál vagyunk
  touchStart = amikor elkezdeed húzni a slide-ot
  */
  ngAfterViewInit(): void {
    this.swiper = new Swiper(this.swiperEl.nativeElement, {
      grabCursor: true, // ez nem müködik? simulateTouch: true, allowTouchMove: true,
      spaceBetween: 24,
      breakpoints: {
        0: { slidesPerView: 1 },
        630: { slidesPerView: 2},
        930: { slidesPerView: 3},
        1230: { slidesPerView: 4 }
      },
      on: {
        slideChange: () => this.updateNavigationState()
      }
    });
  }
    
  



  //böngésző méret változás esetén 
  @HostListener('window:resize')
  onResize() {
    //a Swiper újraszámolja a slide-okat, hogy illeszkedjen az új mérethez.
    this.swiper.update(); 
    this.updateNavigationState(); 
  }





  // nyílak disabled állapot állítása
  private updateNavigationState() {
    if (!this.swiper) return;

    const slidesPerView =
      typeof this.swiper.params.slidesPerView === 'number'
        ? this.swiper.params.slidesPerView
        : 1;

    this.leftDisabled = this.swiper.activeIndex === 0;
    this.rightDisabled = this.swiper.activeIndex >= this.swiper.slides.length - slidesPerView;
  }





  /*
  Nyílak müködése, cél mindig annyi slide-t görgessen egyszere amennyi 
  a szélesség miatt látszik (1, 2, 3, 4).
  */
  nextSlide() {
    const slidesPerView = this.getSlidesPerView();
    const nextIndex = this.swiper.activeIndex + slidesPerView;
    /*
    slideTo: bepített függvény, ami a megadott indexhz görget.
    Math.min: biztosítja hogy ne lépjük túl a slide-ok számán.
    800: animáció időtartam milliszekundumban, azaz 0.8s
    */
    this.swiper.slideTo(Math.min(nextIndex, this.swiper.slides.length - 1), 800);
  }

  prevSlide() {
    const slidesPerView = this.getSlidesPerView();
    const prevIndex = this.swiper.activeIndex - slidesPerView;
    this.swiper.slideTo(Math.max(prevIndex, 0), 800);
  }





  /*
  Segédfüggvény ami vissadja, hogy hány slide látszik egyszerre a képernyőn 
  (attól függően, milyen széles az ablak)

  Valójában erre a saját függvényre nincs mindig szükség, mert a Swiper 
  beépített this.swiper.params.slidesPerView már hasonló információt ad. 
  Itt sincs rá, de mostmár marad!

  Ha a Swiper breakpoints-ei fixek, és a slide-ok mind ugyanolyan szélességűek,
  akkor a swiper.params.slidesPerView mindig helyes számot ad, ami pontosan
  mutatja, hány slide látszik egyszerre a DOM-ban.

  A saját függvény akkor lehet hasznos, ha nincs fix breakpoints, vagy ha 
  a slide-ok szélessége változó (pl. slidesPerView: 'auto'). 
  Ilyenkor a Swiper ténylegesen számolt értéke lehet törtszám is (pl. 2.5),
  míg a saját függvény egész számokat ad vissza a saját breakpont logikád alapján.
  */
  private getSlidesPerView(): number {
    const width = window.innerWidth; // böngészőablak szélessége pixelben
    if (width >= 1230) return 4;
    if (width >= 930)  return 3;
    if (width >= 630)  return 2;
    return 1;
  }

    

  

  //getter - html egyszerűsítésére
  get steps() {
    return this.stepIds.map(id => ({
      numberKey: `HOME_PAGE.THIRD_SECTION.STEP_${id}.STEP`,
      titleKey: `HOME_PAGE.THIRD_SECTION.STEP_${id}.TITLE`,
      descKey: `HOME_PAGE.THIRD_SECTION.STEP_${id}.DESCRIPTION`
    }));
  }
}

