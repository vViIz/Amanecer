import { Injectable } from '@angular/core';
import { arrayRemove, arrayUnion, doc, docData, Firestore, setDoc, updateDoc } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Favorite } from '../models/Favorite';

@Injectable({
  providedIn: 'root'
})
export class FavoriteService {

  private readonly collectionName = 'Favorites';

  constructor(private firestore: Firestore) { }

  // Kedvencek lekérése
  getFavorites(userId: string): Observable<Favorite> {
    const docRef = doc(this.firestore, `${this.collectionName}/${userId}`);
    return docData(docRef) as Observable<Favorite>;
  }

  // Kedvenc hozzáadása
  async addFavorite(userId: string, apartmentId: string) {
    const docRef = doc(this.firestore, `${this.collectionName}/${userId}`);
    await updateDoc(docRef, {
      apartmentIds: arrayUnion(apartmentId)
    }).catch(async err => {
      // ha még nem létezik a dokumentum, létrehozzuk
      await setDoc(docRef, { userId, apartmentIds: [apartmentId] });
    });
  }

   // Kedvenc eltávolítása
  async removeFavorite(userId: string, apartmentId: string) {
    const docRef = doc(this.firestore, `${this.collectionName}/${userId}`);
    await updateDoc(docRef, {
      apartmentIds: arrayRemove(apartmentId)
    });
  }
}
