import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { Country } from '../models/country.model';

@Injectable({
    providedIn: 'root'
})
export class CountriesService {
    private http = inject(HttpClient);
    private readonly API_URL = 'https://restcountries.com/v3.1';
    // Subset of fields to reduce payload
    private readonly FIELDS = 'name,cca3,region,subregion,population,area,languages,flags,borders,capital';

    // Simple in-memory cache
    private countriesCache$: Observable<Country[]> | null = null;

    getCountries(): Observable<Country[]> {
        if (!this.countriesCache$) {
            this.countriesCache$ = this.http.get<Country[]>(
                `${this.API_URL}/all?fields=${this.FIELDS}`
            ).pipe(
                shareReplay(1)
            );
        }
        return this.countriesCache$;
    }

    getCountryByCode(code: string): Observable<Country[]> {
        // Fetch full details to ensure we have currencies and all data
        // Removing fields filter avoids potential API issues with specific combinations
        return this.http.get<Country[]>(`${this.API_URL}/alpha/${code}`);
    }
}
