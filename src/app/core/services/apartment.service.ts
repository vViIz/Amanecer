import {  Injectable} from '@angular/core';
import { collectionData } from '@angular/fire/firestore';
import {  collection, CollectionReference,  doc,  DocumentReference, limit, orderBy, query, serverTimestamp, setDoc, Query, Timestamp, where} from 'firebase/firestore';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { Apartment } from '../models/Apartment';
import { Auth } from '@angular/fire/auth';
import { docData, Firestore } from '@angular/fire/firestore';
import { Filter } from '../models/Filter.model';
import { SpecialFloor } from '../models/enums/floor.enum';
import { LocationTag } from '../models/LocationTag';
import { floorOrder } from '../utils/floor-utils';


@Injectable({
  providedIn: 'root'
})
export class ApartmentService {
  
  private readonly collectionName = 'Apartments';


  /*
  BehaviorSubjet: mindig van aktuális értéke, az üj feliratkoz azonnal megkapja a legutobbi listát
  results$ csak olvasható kivülről, komponensek erre iratkoznak fel
  */
  private resultsSubject = new BehaviorSubject<Apartment[]>([]);
  results$ = this.resultsSubject.asObservable();
  
  constructor(private firestore: Firestore, private auth: Auth) { }




  //lekéri az összes apartment
  getAllApartments(): Observable<Apartment[]>  {
    const ref = collection(this.firestore, this.collectionName) as CollectionReference<Apartment>;
    return collectionData<Apartment>(ref, { idField: 'id' }) as Observable<Apartment[]>; 
  }




  getApartmentById(id: string): Observable<Apartment | undefined> {
    const ref = doc(this.firestore, `${this.collectionName}/${id}`) as DocumentReference<Apartment>;
    return docData(ref, { idField: 'id' }) as Observable<Apartment | undefined>;
  }





  //lekéri az összes olyan lakást aminek a státusza aktív
  getActiveApartments(): Observable<Apartment[]> {
    const ref = query(
      collection(this.firestore, this.collectionName),
      where('status', '==', 'active')
    ) as Query<Apartment>;

    return collectionData(ref, { idField: 'id' }) as Observable<Apartment[]>;
  }




  // alap inicializálás oldal betöltéskor, lekérdezi a aktív lakásokat, 
  // egyszer fut le, és az eredeményt betölti a resultsSubject-be
  initAllApartments() {
    this.getActiveApartments()
      .subscribe(apartments => {
        this.resultsSubject.next(apartments);
      });
  }





  // keresés belépési pontja, take(1) elveszi az első listát, majd automatikus leiratkozk
  search(filter: Filter) {
    this.getActiveApartments()
    .pipe(take(1))
    .subscribe(apartments => {
      this.resultsSubject.next(
        this.applyClientFilters(apartments, filter)
      );
    });
  }




  /* 
  töröljük az aktív keressési szűrőt, és újra az összes lakást mutatjuk. 
  all = Apartment[]
  resultsSubject.next(all): minen feiratkozó megkapja az új listát

  */
  resetToAll() {
    this.getActiveApartments()
      .pipe(take(1))
      .subscribe(all => this.resultsSubject.next(all));
  }

  



  async addApartment(apartment: Omit<Apartment, 'id' | 'userId'| 'createdAt' | 'updatedAt'>): Promise<void>{
    const currentUser = this.auth.currentUser;

    if (!currentUser) throw new Error('User not authenticated');
    
    const id = doc(collection(this.firestore, this.collectionName)).id;
    const fullApartment: Apartment = {
      ...apartment,
      id,
      userId: currentUser.uid,
      createdAt: Timestamp.now(),       
      updatedAt:  Timestamp.now()  // később frissíteni kell minden módosításnál
    };

    const ref = doc(this.firestore, `${this.collectionName}/${id}`) as DocumentReference<Apartment>;
    return await setDoc(ref, fullApartment);

  }





  /*
  A összetett lekérdezés miatt kell firebasben egy indexet állítani.
  Index nélkül végig kellene néznie minden dokumentumot, megnézni a státuszt, 
  majd rendezni dátum szerint. Túl lassú.
  Az indexszel már alapból sorba vannak redezve, és csak le kell venni az első 12-t.
  Miért nem kell index mindenhez? Firestore automatikusan indexel 1 mezős lekérdezéseket.

  Lépések:
  Konzol hiba: FirebaseError: The query requires an index. You can create it here: <url>.
  Ez a link a Firestore konzol Create Index oldalára visz. 
  Már előre ki van töltve az index mezői szerint.
  Ha nincs link akkor manuálisan Firestore Datbase/ Indexes / Add Indexes, majd mezők kitöltése
  */
  getLatestApartments(limitCount: number = 12): Observable<Apartment[]> {
    const ref = collection(this.firestore, this.collectionName) as CollectionReference<Apartment>;
    const q: Query<Apartment> = query(
      ref, 
      where('status', '==', 'active'),
      orderBy('createdAt', 'desc'), 
      limit(limitCount)
    );
    return collectionData(q, { idField: 'id' });
  }





  // kliens oldali szűrés
  applyClientFilters(apartments: Apartment[], filter: Filter): Apartment[] {
    return apartments.filter(a => {

      const price = Number(a.price.toString().replace(/\s/g, ''));

      console.log(typeof price, price);
      if (filter.minPrice != null && price < filter.minPrice) return false;
      if (filter.maxPrice != null && price > filter.maxPrice) return false;

      if (filter.minSize != null && a.size < filter.minSize) return false;
      if (filter.maxSize != null && a.size > filter.maxSize) return false;

      if (filter.minRoomCount != null && a.roomCount < filter.minRoomCount) return false;
      if (filter.maxRoomCount != null && a.roomCount > filter.maxRoomCount) return false;

      if (!this.locationMatches(a, filter.location)) {
        return false;
      }

      if (filter.minFloor != null || filter.maxFloor != null) {
        if (!this.floorMatches(a.floor, filter.minFloor, filter.maxFloor)) {
          return false;
        }
      }

      if (!this.matchesIfKnown(filter.type, a.type)) return false;
      if (!this.matchesIfKnown(filter.condition, a.condition)) return false;
      if (!this.matchesIfKnown(filter.view, a.view)) return false;
      if (!this.matchesIfKnown(filter.orientation, a.orientation)) return false;
      if (!this.matchesIfKnown(filter.parking, a.parking)) return false;
      if (!this.matchesIfKnown(filter.bathroomLayout, a.bathroomLayout)) return false;

      if (filter.onlyWithImages && (!a.images || a.images.length === 0)) return false;

      for (const key of [
        'elevator',
        'balcony',
        'airConditioning',
        'energyEfficient',
        'barrierFree',
        'gardenConnection',
        'animalFriendly'
      ] as const) {
        if (filter[key] === true && a[key] === false) return false;
      }

      return true;
    });
  }




  /*
  generikus függvény <T>: bármilyen típusra müködik (type, parking..)
  két bemenet, filterValues amit a user kiválaszt (pl. ['flat', 'house']) és
  apartmentValue ami az adott lakásnál van (pl. 'flat')
  
  */
  private matchesIfKnown<T>(filterValues: T[] | undefined, apartmentValue: T | undefined): boolean {
    if (!filterValues?.length) return true;   // nincs szűrés, minden lakás megfelel
    if (apartmentValue == null) return true;  // nincs adat a lakásnál, szintén minden lakás megfelel
    return filterValues.includes(apartmentValue); // megnezi, hogy a lakás értéke benne van a szűrű listában
  }





  // a lakás a keresett emletek tartományába esik-e
  private floorMatches(
    apartmentFloor: SpecialFloor | number | undefined,
    min: SpecialFloor | number | undefined,
    max: SpecialFloor | number | undefined
    ): boolean {
      
    // ha a lakásnak nincs emelete, maradhat
    if (apartmentFloor == null) return true;

    const value = floorOrder(apartmentFloor);
    const minValue = floorOrder(min);
    const maxValue = floorOrder(max);

    if (value < minValue) return false;
    if (value > maxValue) return false;

    return true;
  }





  // location szűrés
  private locationMatches(apartment: Apartment, locations: LocationTag[] | undefined): boolean {

    if (!locations || locations.length === 0) {
      return true;
    }

    const apartmentDistrict = apartment.address.district; // XI
    const neighborhood = apartment.address.neighborhood?.toLowerCase() ?? '';
    const street = apartment.address.street?.toLowerCase() ?? '';

    //elég ha egy location passzol
    return locations.some(tag => {
      const value = tag.value.toLowerCase();

      switch (tag.type) {
        case 'district':
          return apartmentDistrict === tag.value; //'XI' === 'XI'

        case 'neighborhood':
          return neighborhood.includes(value);

        case 'street':
          return street.includes(value);

        default:
          return false;
      }
    });
  }



  async updateApartment(apartment: Apartment): Promise<void> {
    const ref = doc(this.firestore, `${this.collectionName}/${apartment.id}`) as DocumentReference<Apartment>;
    return await setDoc(ref, apartment);
  }


}


