import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { HttpClient, provideHttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { provideAnimations } from '@angular/platform-browser/animations';

import { environment } from '../environments/environment';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideAuth, getAuth } from '@angular/fire/auth';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';


/*
 Ez a függvény létrehoz egy TranslateHttpLoader példányt, amit az ngx-translate-hez használunk. 
 Ez az a loader, ami: az Angular HttpClient segítségével betölti a fordításokat a /i18n/ mappából,
 .json kiterjesztésű fájlokat keres (pl. en.json, hu.json stb.). 
*/
export function createTranslateLoader(http: HttpClient) {
  return new TranslateHttpLoader(http, '/i18n/', '.json');
}


/*
Ez az Angular TranslateModule.forRoot(...) hívása, standalone módban. 
A forRoot() visszaad egy konfigurációs objektumot, amely tartalmazza a nyelvi fordítások működéséhez szükséges providers tömböt.
*/
const translateProviders = TranslateModule.forRoot({
  defaultLanguage: 'hu',
  loader: {
    provide: TranslateLoader,
    useFactory: createTranslateLoader,
    deps: [HttpClient]
  }
}).providers ?? [];



/*
Egy központi konfigurációs fájl, globális szolgáltatók (providers) regisztrálására, 
amelyet az egész alkalamzás használni fog: HttpClient, Router, i18n...

provideZoneChangeDetection({ eventCoalescing: true });
Coalescing = "összegyűjtés", "összefogás"
Azt jelenti, hogy több egymást követő DOM eseményt (pl. scroll, input, click), amelyek szinte egyszerre történnek, egyetlen change detection ciklusba sűrít az Angular.
Ez csökkenti a teljesítménybeli terhelést.
*/


export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }), 
    provideRouter(routes),
    provideHttpClient(),
    ...translateProviders,
    provideAnimations(),

    provideFirebaseApp(() => initializeApp(environment.firebaseConfig)),
    provideAuth(() => getAuth()),
    provideFirestore(() => getFirestore()),
   
  ]
};
