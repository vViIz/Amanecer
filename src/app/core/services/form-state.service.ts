import { Injectable } from '@angular/core';

import { FormState } from '../models/ListingFromState';



@Injectable({
  providedIn: 'root'
})
export class FormStateService {
  private storageKeyPrefix = 'listingFormState_';

  constructor() { }

  private getStorageKey(userId: string): string {
    return `${this.storageKeyPrefix}${userId}`;
  }

  saveState(userId: string, state: FormState): void {
    localStorage.setItem(this.getStorageKey(userId), JSON.stringify(state));
  }

  loadState(userId: string): FormState | null {
    const item = localStorage.getItem(this.getStorageKey(userId));
    if (!item) return null;
    try {
      return JSON.parse(item) as FormState;
    } catch {
      return null;
    }
  }



  clearState(): void {
    localStorage.clear();
  }
}
