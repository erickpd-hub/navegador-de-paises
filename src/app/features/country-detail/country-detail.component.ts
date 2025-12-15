import { Component, OnInit, inject, ViewChild, ElementRef } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { switchMap, map } from 'rxjs/operators';
import { Observable, combineLatest } from 'rxjs';
import { CountriesService } from '../../core/services/countries.service';
import { StorageService } from '../../core/services/storage.service';
import { Country } from '../../core/models/country.model';
import { LoaderComponent } from '../../shared/components/loader/loader.component';
import { SimilarCountriesComponent } from './similar-countries.component';
import { CountryStatsChartComponent } from './country-stats-chart.component';

@Component({
  selector: 'app-country-detail',
  standalone: true,
  imports: [CommonModule, LoaderComponent, SimilarCountriesComponent, RouterLink, CountryStatsChartComponent],
  template: `
    <div class="nav-buttons">
      <button (click)="goBack()" class="nav-btn back-btn">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" style="margin-right: 0.5rem">
          <path fill-rule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z"/>
        </svg>
        Volver
      </button>
      <a routerLink="/" class="nav-btn back-btn home-btn">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 0.5rem">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
          <polyline points="9 22 9 12 15 12 15 22"></polyline>
        </svg>
        Inicio
      </a>
    </div>

    <div *ngIf="vm$ | async as vm" class="detail-container">
      <div *ngIf="vm.country; else loading" class="content">
        
        <div class="flag-wrapper">
          <img [src]="vm.country.flags.svg" [alt]="vm.country.name.common" class="main-flag">
        </div>

        <div class="info-wrapper">
          <h1>{{ vm.country.name.common }}</h1>
          
          <div class="stats-grid">
            <div class="col">
              <p><span>Nombre Nativo: </span> <strong>{{ getNativeName(vm.country) }}</strong></p>
              <p><span>Población:</span> <strong>{{ vm.country.population | number }}</strong></p>
              <p><span>Región: </span> <strong>{{ vm.country.region }}</strong></p>
              <p><span>Sub Región: </span> <strong>{{ vm.country.subregion }}</strong></p>
              <p><span>Capital:</span> <strong>{{ vm.country.capital?.join(', ') || 'N/A' }}</strong></p>
            </div>
            <div class="col">
              <p><span>Top Level Domain:</span> <strong>{{ vm.country.cca3 }}</strong></p>
              <p><span>Moneda: </span> <strong>{{ getCurrencies(vm.country) }}</strong></p> 
              <p><span>Idiomas: </span> <strong>{{ getLanguages(vm.country) }}</strong></p>
            </div>
          </div>

          <div class="border-countries" *ngIf="vm.country.borders?.length">
             <strong>Países Limitrofes:</strong>
             <div class="borders-list">
               <span *ngFor="let border of vm.country.borders" class="border-tag">{{ border }}</span>
             </div>
          </div>

          <div class="actions">
             <button (click)="toggleFavorite(vm.country.cca3)" class="nav-btn fav-btn" [class.active]="isFavorite(vm.country.cca3)">
               {{ isFavorite(vm.country.cca3) ? 'Eliminar de Favoritos' : 'Añadir a Favoritos' }}
             </button>
             <button (click)="toggleChart()" class="nav-btn chart-toggle-btn">
               {{ showChart ? 'Ocultar Gráfico Comparativo' : 'Mostrar Gráfico Comparativo' }}
             </button>
          </div>

          <div #chartContainer class="chart-wrapper" [class.expanded]="showChart">
            <div class="chart-content">
              <p class="chart-description">
                Compara la población y el área de este país con los máximos regionales para comprender su escala.
              </p>
              <app-country-stats-chart 
                [country]="vm.country" 
                [allCountries]="vm.allCountries">
              </app-country-stats-chart>
            </div>
          </div>

          <app-similar-countries 
            [country]="vm.country" 
            [allCountries]="vm.allCountries">
          </app-similar-countries>

        </div>
      </div>
      
      <ng-template #loading>
        <app-loader></app-loader>
      </ng-template>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      padding: 3rem 5%;
      animation: fadeIn 0.3s ease-in;
    }
    .nav-buttons {
      display: flex;
      gap: 1rem;
      margin-bottom: 3rem;
    }
    .back-btn {
      /* background handled by .nav-btn */
      border: none;
      box-shadow: 0 0 7px rgba(0,0,0,0.2);
      padding: 0.5rem 2rem;
      border-radius: 5px;
      cursor: pointer;
      /* color handled by .nav-btn */
      display: inline-flex;
      align-items: center;
      text-decoration: none;
    }
    .content {
      display: grid;
      grid-template-columns: minmax(300px, 1fr) 1fr;
      gap: 4rem;
      align-items: start; /* Moved from center to start to align flag to top */
    }
    .main-flag {
      width: 100%;
      max-width: 500px;
      box-shadow: 0 0 10px rgba(0,0,0,0.1);
    }
    .info-wrapper {
      padding: 2rem 0;
    }
    h1 {
      margin-bottom: 2rem;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2rem;
      margin-bottom: 2rem;
    }
    p {
      margin-bottom: 0.5rem;
      line-height: 1.6;
      color: #ccc; 
      display: flex;
    }
    strong {
      font-weight: 600;
      color: var(--text-color);
      margin-right: 0.5rem; 
    }
    .border-tag {
      display: inline-block;
      min-width: 60px;
      text-align: center;
      padding: 0.3rem 0.5rem;
      box-shadow: 0 0 4px rgba(0,0,0,0.1);
      margin: 0.3rem;
      border-radius: 3px;
      font-size: 0.9rem;
      background: var(--element-bg); 
      background: #2b2b2b; /* Explicit Dark Mode Gray */
    }
    :host-context(.light-mode) .border-tag {
      background: #e0e0e0; /* Explicit Light Mode Gray */
      color: #333;
    }
    .border-countries {
      margin-top: 2rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .borders-list {
      display: flex;
      flex-wrap: wrap; /* Enables wrapping to next line */
      gap: 0.5rem;
      width: 100%;
    }
    .actions {
      margin-top: 4rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .fav-btn {
      padding: 0.8rem 1.5rem;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.2s;
    }
    .fav-btn.active {
      background: #eebb00;
      border-color: #eebb00;
      color: #fff;
    }
    @media (max-width: 900px) {
      .content {
        grid-template-columns: 1fr;
        gap: 2rem;
      }
    }
    @media (max-width: 600px) {
      .stats-grid {
        grid-template-columns: 1fr;
      }
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .chart-toggle-btn {
      position: relative;
      background: #444; /* Gray base */
      color: #fff;
      border: none !important;
      min-width: 200px;
      overflow: hidden;
      z-index: 1;
      border-radius: 5px;
      padding: 0.8rem 1.5rem;
      font-weight: 600;
      cursor: pointer;
      /* Animation setup */
      transition: color 0.3s ease;
    }
    .chart-toggle-btn::before {
      content: '';
      position: absolute;
      top: 0;
      left: 50%; /* Start from center */
      transform: translateX(-50%);
      width: 0;
      height: 100%;
      background: #fff;
      z-index: -1;
      transition: width 0.3s ease;
    }
    .chart-toggle-btn:hover {
       color: #000; /* Text turns black on white bg */
    }
    .chart-toggle-btn:hover::before {
       width: 100%; /* Expand to edges */
    }
    .chart-wrapper {
      display: grid;
      grid-template-rows: 0fr;
      transition: grid-template-rows 0.5s ease-out;
      margin-top: 2rem;
    }
    .chart-wrapper.expanded {
      grid-template-rows: 1fr;
    }
    .chart-content {
      overflow: hidden;
    }
    .chart-description {
      margin-bottom: 1rem;
      font-style: italic;
      color: #888;
      text-align: center;
    }
  `]
})
export class CountryDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private location = inject(Location);
  private countriesService = inject(CountriesService);
  private storageService = inject(StorageService);

  vm$: Observable<{ country: Country | undefined; allCountries: Country[] }>;

  constructor() {
    // Still need all countries for "Similar Countries" logic
    const allCountries$ = this.countriesService.getCountries();

    const country$ = this.route.paramMap.pipe(
      map(params => params.get('code')),
      switchMap(code => {
        if (!code) return [undefined];
        // Fetch specific country details (with currencies) from API
        return this.countriesService.getCountryByCode(code).pipe(
          map(result => result.length > 0 ? result[0] : undefined)
        );
      })
    );

    this.vm$ = combineLatest([country$, allCountries$]).pipe(
      map(([country, allCountries]) => ({ country, allCountries }))
    );
  }

  ngOnInit() {
    // Scroll to top on nav
    window.scrollTo(0, 0);
  }

  goBack() {
    this.location.back();
  }

  getNativeName(country: Country): string {
    if (!country.name.nativeName) return country.name.common;
    const firstKey = Object.keys(country.name.nativeName)[0];
    return country.name.nativeName[firstKey].common;
  }

  getLanguages(country: Country): string {
    if (!country.languages) return 'N/A';
    return Object.values(country.languages).join(', ');
  }

  getCurrencies(country: Country): string {
    if (!country.currencies) return 'N/A';
    return Object.values(country.currencies).map(c => c.name).join(', ');
  }

  isFavorite(cca3: string): boolean {
    return this.storageService.isFavorite(cca3);
  }

  toggleFavorite(cca3: string) {
    this.storageService.toggleFavorite(cca3);
  }

  showChart = false;
  @ViewChild('chartContainer') chartContainer!: ElementRef;

  toggleChart() {
    this.showChart = !this.showChart;
    if (this.showChart) {
      setTimeout(() => {
        this.chartContainer.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 300); // Wait for transition to mostly finish
    }
  }
}
