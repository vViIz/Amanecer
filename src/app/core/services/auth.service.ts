import { Injectable } from '@angular/core';
import { 
  Auth, 
  authState, 
  createUserWithEmailAndPassword, 
  GoogleAuthProvider, 
  signInWithEmailAndPassword, 
  signInWithPopup
} from '@angular/fire/auth';
import { User as FirebaseUser, sendPasswordResetEmail, UserCredential } from 'firebase/auth';
import { User } from '../models/User'
import { docData, Firestore } from '@angular/fire/firestore';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { map, Observable, of, switchMap } from 'rxjs';
import { AngularFireAuth } from '@angular/fire/compat/auth';


@Injectable({
  providedIn: 'root'
})
export class AuthService {
  user$!: Observable<User | null>;

  constructor(
    private auth: Auth,
    private firestore: Firestore
  ) {   

    this.user$ = authState(this.auth).pipe(
      switchMap(firebaseUser => {
        if(!firebaseUser){
          return of(null);
        }
        const userDoc = doc(this.firestore, `Users/${firebaseUser.uid}` );
        return docData(userDoc) as Observable<User>;
      })
    )
  }

 

 
  async login(email:string, password: string): Promise<void>{
    await signInWithEmailAndPassword(this.auth, email, password);
  }



  async resetPassword(email: string): Promise<void> {
    return sendPasswordResetEmail(this.auth, email);
  }



  async register(email: string, password: string): Promise<void>{
    const userCredential = await createUserWithEmailAndPassword(this.auth, email, password);
    const firebaseUser = userCredential.user;

    const userData: User = {
      uid: firebaseUser.uid,
      email: firebaseUser.email!,
    }

    await setDoc(doc(this.firestore, 'Users', userData.uid), userData);  
  }



  async signInWithGoogle(): Promise<void> {
    
    const provider = new GoogleAuthProvider();
    const userCredential: UserCredential = await signInWithPopup(this.auth, provider);
    const firebaseUser = userCredential.user;

    const userDocRef = doc(this.firestore, 'Users', firebaseUser.uid);
    const userDocSnap = await getDoc(userDocRef);

    if (!userDocSnap.exists()) {
      const userData: User = {
        uid: firebaseUser.uid,
        email: firebaseUser.email!,
      };
      await setDoc(userDocRef, userData);
    }
  }


  
  logout(): Promise<void> {
    return this.auth.signOut();
  }


  async updateUserContactInfo(data: {
    name?: { firstname: string; lastname: string };
    phoneNumber?: string;
  }): Promise<void> {
    const currentUser = this.auth.currentUser;

    if (!currentUser) {
      throw new Error('Felhasználó nincs bejelentkezve.');
    }

    const userRef = doc(this.firestore, `Users/${currentUser.uid}`);

    await setDoc(userRef, data, { merge: true }); // ✅ csak a küldött mezőket frissíti
  }



}
