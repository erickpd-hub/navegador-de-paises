import { Component, OnInit, inject, ViewChild, ElementRef, AfterViewInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { debounceTime, distinctUntilChanged, combineLatest, map, startWith, Subscription } from 'rxjs';
import { CountriesService } from '../../core/services/countries.service';
import { StorageService } from '../../core/services/storage.service';
import { CountryCardComponent } from '../../shared/components/country-card/country-card.component';
import { LoaderComponent } from '../../shared/components/loader/loader.component';
import { Country } from '../../core/models/country.model';

@Component({
  selector: 'app-country-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CountryCardComponent, LoaderComponent, RouterModule],
  template: `
    <div class="controls">
      <div *ngIf="isFavoritesMode" class="favorites-header">
        <div class="favorites-actions">
          <button class="nav-btn" (click)="goBack()">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" style="margin-right: 0.5rem">
              <path fill-rule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z"/>
            </svg>
            Volver
          </button>
          <a routerLink="/" class="nav-btn">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 0.5rem">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
            Inicio
          </a>
        </div>
        <div class="favorites-title">Tus Favoritos</div>
      </div>
      <div class="search-wrapper" *ngIf="!isFavoritesMode">
        <i class="search-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
             <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/>
          </svg>
        </i>
        <input 
          type="text" 
          [formControl]="searchControl" 
          placeholder="Buscar un país..."
          aria-label="Buscar un país">
      </div>
      
      <div class="filter-wrapper custom-dropdown">
        <button class="dropdown-trigger" (click)="toggleDropdown()">
          {{ getRegionLabel(regionControl.value) || 'Filtrar por Región' }}
          <span class="arrow" [class.open]="isDropdownOpen">
             <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" viewBox="0 0 16 16">
               <path fill-rule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z"/>
             </svg>
          </span>
        </button>
        <div class="dropdown-menu" *ngIf="isDropdownOpen || isDropdownClosing" [class.closing]="isDropdownClosing">
           <div class="dropdown-item" (click)="selectRegion('')">Todos</div>
           <div class="dropdown-item" *ngFor="let region of regions" (click)="selectRegion(region.value)">
             {{ region.label }}
           </div>
        </div>
      </div>
    </div>

    <app-loader *ngIf="loading$ | async"></app-loader>


    <div class="grid">
      <app-country-card 
        *ngFor="let country of visibleCountries" 
        [country]="country">
      </app-country-card>
      
      <div *ngIf="!loading && allFilteredCountries.length === 0" class="no-results">
        No se encontraron resultados.
      </div>

      <!-- Sentinel for Infinite Scroll -->
      <div #sentinel class="sentinel"></div>

      <!-- Back To Top Button -->
      <button 
        *ngIf="showBackToTop" 
        class="back-to-top" 
        (click)="scrollToTop()"
        aria-label="Back to top">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 16 16">
          <path fill-rule="evenodd" d="M8 12a.5.5 0 0 0 .5-.5V5.707l2.146 2.147a.5.5 0 0 0 .708-.708l-3-3a.5.5 0 0 0-.708 0l-3 3a.5.5 0 1 0 .708.708L7.5 5.707V11.5a.5.5 0 0 0 .5.5z"/>
        </svg>
      </button>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      padding: 3rem 5%;
    }
    .controls {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 3rem;
    }
    .search-wrapper {
      position: relative;
      width: 100%;
      max-width: 480px;
    }
    .search-icon {
      position: absolute;
      left: 1.5rem;
      top: 50%;
      transform: translateY(-50%);
      color: #848484;
      font-style: normal;
      display: flex;
      align-items: center;
      justify-content: center;
      height: 1rem;
      width: 1rem;
    }
    input, select {
      width: 100%;
      padding: 1rem 1rem 1rem 3.5rem;
      border: none;
      border-radius: 5px;
      background: var(--element-bg, #fff);
      box-shadow: 0 2px 9px rgba(0,0,0,0.05);
      color: inherit;
      font-family: inherit;
    }
    /* Custom Dropdown Styles */
    .custom-dropdown {
      position: relative;
      width: 200px;
      align-self: flex-start;
    }
    .dropdown-trigger {
      width: 100%;
      padding: 1rem 1.5rem;
      border: none;
      border-radius: 5px;
      background: var(--element-bg, #fff);
      box-shadow: 0 2px 9px rgba(0,0,0,0.05);
      color: inherit;
      font-family: inherit;
      cursor: pointer;
      display: flex;
      justify-content: space-between;
      align-items: center;
      text-align: left;
    }
    .arrow {
      transition: transform 0.3s ease;
      display: flex;
    }
    .arrow.open {
      transform: rotate(180deg);
    }
    .dropdown-menu {
      position: absolute;
      top: 100%;
      margin-top: 2px; /* Slight separation */
      left: 0;
      width: 100%;
      background: var(--element-bg, #fff);
      border-radius: 5px;
      box-shadow: 0 5px 15px rgba(0,0,0,0.2);
      z-index: 10;
      overflow: hidden;
      transform-origin: top;
      animation: slideDown 0.3s ease forwards;
      border: 1px solid rgba(255, 255, 255, 0.15);
    }
    .dropdown-menu.closing {
      animation: slideUp 0.3s ease forwards;
    }
    .dropdown-item {
      padding: 0.8rem 1.5rem;
      cursor: pointer;
      transition: all 0.3s ease;
      background: linear-gradient(to right, white 50%, var(--element-bg) 50%);
      background-size: 210% 100%;
      background-position: 100% 0;
      
    }
    .dropdown-item:last-child {
  
    }
    .dropdown-item:hover {
      background-position: 0 0;
      color: black;
      padding-left: 2rem; 
    }
    :host-context(.light-mode) .dropdown-item {
      background: linear-gradient(to right, black 50%, var(--element-bg) 50%);
      background-size: 210% 100%;
      background-position: 100% 0;
    }
    :host-context(.light-mode) .dropdown-item:hover {
      background-position: 0 0;
      color: white;
      padding-left: 2rem;
    }
    @keyframes slideDown {
      from { opacity: 0; transform: scaleY(0); }
      to { opacity: 1; transform: scaleY(1); }
    }
    @keyframes slideUp {
        from { opacity: 1; transform: scaleY(1); }
        to { opacity: 0; transform: scaleY(0); }
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 4rem;
    }
    .sentinel {
      width: 100%;
      height: 20px;
      grid-column: 1 / -1; /* Span full width to ensure intersection */
    }
    .no-results {
      grid-column: 1 / -1;
      text-align: center;
      margin-top: 2rem;
      font-size: 1.2rem;
    }
    .favorites-header {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      align-items: flex-start;
      margin-bottom: 2rem;
    }
    .favorites-title {
        font-size: 1.5rem;
        font-weight: bold;
    }
    .favorites-actions {
      display: flex;
      gap: 1rem;
    }
    @media (max-width: 600px) {
      .controls {
        flex-direction: column;
      }
      select {
        width: 100%;
      }
    }
    .back-to-top {
      position: fixed;
      bottom: 2rem;
      right: 2rem;
      width: 3.5rem;
      height: 3.5rem;
      border-radius: 50%;
      background: var(--element-bg);
      color: var(--text-color);
      border: none;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 100;
      transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
      opacity: 0;
      animation: fadeIn 0.3s forwards;
    }
    .back-to-top:hover {
      transform: translateY(-5px);
      box-shadow: 0 6px 16px rgba(0,0,0,0.4);
      background: var(--text-color);
      color: var(--element-bg);
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    `
  ]
})
export class CountryListComponent implements OnInit, AfterViewInit, OnDestroy {
  private countriesService = inject(CountriesService);
  private storageService = inject(StorageService);
  private route = inject(ActivatedRoute);
  private location = inject(Location);

  @ViewChild('sentinel') sentinel!: ElementRef;

  searchControl = new FormControl('');
  regionControl = new FormControl('');

  regions = [
    { value: 'Africa', label: 'África' },
    { value: 'Americas', label: 'América' },
    { value: 'Asia', label: 'Asia' },
    { value: 'Europe', label: 'Europa' },
    { value: 'Oceania', label: 'Oceanía' },
    { value: 'Antarctic', label: 'Antártida' }
  ];

  getRegionLabel(value: string | null): string {
    if (!value) return '';
    const region = this.regions.find(r => r.value === value);
    return region ? region.label : value;
  }
  loading = true;
  isFavoritesMode = false;
  isDropdownOpen = false;
  isDropdownClosing = false;
  showBackToTop = false;

  // Infinite Scroll State
  allFilteredCountries: Country[] = [];
  visibleCountries: Country[] = [];
  batchSize = 20;
  private observer: IntersectionObserver | undefined;
  private subscription: Subscription | undefined;

  // Streams
  countries$ = this.countriesService.getCountries();

  loading$ = this.countries$.pipe(
    map(c => !c),
    startWith(true)
  );

  filteredCountries$ = combineLatest([
    this.countries$,
    this.searchControl.valueChanges.pipe(startWith(''), debounceTime(300), distinctUntilChanged()),
    this.regionControl.valueChanges.pipe(startWith('')),
    this.route.url
  ]).pipe(
    map(([countries, search, region, url]) => {
      this.loading = false;

      this.isFavoritesMode = url.length > 0 && url[0].path === 'favorites';

      let filtered = countries;

      if (this.isFavoritesMode) {
        filtered = filtered.filter(c => this.storageService.isFavorite(c.cca3));
      }

      if (region) {
        filtered = filtered.filter(c => c.region === region);
      }

      if (search) {
        const term = search.toLowerCase();
        filtered = filtered.filter(c =>
          c.name.common.toLowerCase().includes(term) ||
          c.name.official.toLowerCase().includes(term)
        );
      }

      return filtered;
    })
  );

  ngOnInit() {
    this.subscription = this.filteredCountries$.subscribe(countries => {
      this.allFilteredCountries = countries;
      this.visibleCountries = [];
      this.loadMore(); // Load initial batch

      // Need to reset observer if we had no results before but now we do, 
      // though the sentinel is always there if visibleCountries has length... 
      // Actually sentinel is always in DOM in my planned template changes? 
      // No, usually at bottom.
      // We might need to handle the case where 'countries' is empty.
    });
  }

  ngAfterViewInit() {
    this.setupObserver();
  }

  ngOnDestroy() {
    if (this.observer) {
      this.observer.disconnect();
    }
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  setupObserver() {
    const options = {
      root: null,
      rootMargin: '200px', // Preload before reaching exact bottom
      threshold: 0.1
    };

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.loadMore();
        }
      });
    }, options);

    if (this.sentinel) {
      this.observer.observe(this.sentinel.nativeElement);
    } else {
      // Sentinel might not be rendered yet if using *ngIf, check updates
      // However, typical pattern with QueryList changes or waiting for view check.
      // Since sentinel is static in template (or will be), this usually works unless *ngIf hides it.
    }

    // Fallback: If sentinel changes (e.g. from *ngIf), we might need to re-observe.
    // For now, assuming sentinel is always present or handled.
  }

  loadMore() {
    if (this.visibleCountries.length >= this.allFilteredCountries.length) return;

    const nextBatch = this.allFilteredCountries.slice(
      this.visibleCountries.length,
      this.visibleCountries.length + this.batchSize
    );

    this.visibleCountries = [...this.visibleCountries, ...nextBatch];
  }

  goBack() {
    this.location.back();
  }

  toggleDropdown() {
    if (this.isDropdownOpen) {
      this.closeDropdown();
    } else {
      this.isDropdownOpen = true;
      this.isDropdownClosing = false;
    }
  }

  closeDropdown() {
    this.isDropdownClosing = true;
    this.isDropdownOpen = false;
    setTimeout(() => {
      this.isDropdownClosing = false;
    }, 300);
  }

  selectRegion(region: string) {
    this.regionControl.setValue(region);
    this.closeDropdown();
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    this.showBackToTop = window.scrollY > 1500;
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
