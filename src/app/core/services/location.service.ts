import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
import { LocationTag } from '../models/LocationTag';

@Injectable({
  providedIn: 'root'
})
export class LocationService {

  private overpassUrl = 'https://overpass-api.de/api/interpreter';

  constructor(private http: HttpClient) { }

  getLocationData(): Observable<Record<string, string[]>> {
    return this.http.get<Record<string, string[]>>('/json/location.json');
  }

  getStreets(streetPart: string): Observable<string[]> {
    if (streetPart.length < 3) {
      return of([]);  // Rögtön üres tömb, ha túl rövid a keresőszó
    }

    const query = `
      [out:json][timeout:25];
      area["name"="Budapest"]["boundary"="administrative"]["admin_level"="6"]->.searchArea;
      way(area.searchArea)["highway"]["name"~"${streetPart}",i];
      out tags;
    `;

    return this.http.post<any>(this.overpassUrl, query, {
      headers: { 'Content-Type': 'text/plain' }
    }).pipe(
      map(response => {
        const streets = new Set<string>();
        if (response && response.elements) {
          response.elements.forEach((el: any) => {
            if (el.tags && el.tags.name) {
              streets.add(el.tags.name);
            }
          });
        }
        return Array.from(streets).sort();
      }),
      catchError(err => {
        console.warn('Overpass timeout, retry later', err);
        return of([]);
      })
    );
  }


  getLocationOptions(): Observable<LocationTag[]>{
    return this.getLocationData().pipe(
      map(data => {
        const result: LocationTag[] = [];

        Object.entries(data).forEach(([district, neighborhoods]) => {

          //kerület
          result.push({
            type: 'district',
            value: district
          });

          //városrészek
          neighborhoods.forEach(n => {
            result.push({
              type: 'neighborhood',
              value: n
            });
          });
        });

        return result;
      })
    );
  }




  
  
}
