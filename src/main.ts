import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';
import { register as registerSwiperElements } from 'swiper/element/bundle'; //swiperjs

/*
Swiperjs library
Mivel standalon angular 16+-ot használok, nincsenek modulok, azonban alapvetően a swiperjs-hez kellene.
A registerSwiperElements() hívással a Swiper custom elemei globálisan elérhetőek lesznek.

Hamarabb szerepeljen mint a bootstrapApplication(), mert így a custom elemek már regisztráva vannak, 
mire Angular elkezdei renderelni a template-ket.
Ha a registerSwiperElements() bootstrap után történik, akkor az Angular már renderelni próbálja a 
<swiper-container> és <swiper-slide> elemeket, és előfordulhat, hogy még nem ismeri fel őket, ami hibát okozhat.
*/
registerSwiperElements();




/*
bootstrapApplication(...): Ez inditja el az Angular alkamazást AppModule nélkül, a megadott AppComponent-el, ami satnadlone.
Régen: platformBrowserDynamic().bootstrapModule(AppModule)
appConfing egy konfigurációs objektum => app.confing.ts
*/
bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));



document.addEventListener('DOMContentLoaded', () => {
  const loader = document.getElementById('initial-loader');
  if (loader) loader.remove();
});