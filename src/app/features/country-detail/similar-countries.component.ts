import { Component, Input, OnChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Country, SimilarityMetrics } from '../../core/models/country.model';
import { SimilarityService } from '../../core/services/similarity.service';

@Component({
  selector: 'app-similar-countries',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="similar-section" *ngIf="similar.length > 0">
      <h3>Paises similares</h3>
      <div class="similar-grid">
        <div *ngFor="let item of similar" class="similar-card">
          <a [routerLink]="['/country', item.country.cca3]" class="link">
            <img [src]="item.country.flags.png" [alt]="item.country.name.common" class="flag">
            <div class="info">
              <h4>{{ item.country.translations?.['spa']?.common || item.country.name.common }}</h4>
              <div class="reasons">
                <span *ngFor="let reason of item.reasons" class="tag">{{ reason }}</span>
              </div>
            </div>
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .similar-section {
      margin-top: 3rem;
    }
    h3 {
      margin-bottom: 1.5rem;
    }
    .similar-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 2rem;
    }
    .similar-card {
      background: var(--element-bg, #fff);
      border-radius: 8px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.2);
      overflow: hidden;
      transition: all 0.3s ease;
      height: 100%;
      display: flex;
      flex-direction: column;
    }
    .similar-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 10px 15px rgba(0,0,0,0.3);
    }
    .link {
      text-decoration: none;
      color: inherit;
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    .flag {
      width: 100%;
      height: 140px; /* Taller flag area */
      object-fit: cover;
    }
    .info {
      padding: 1.25rem;
      flex-grow: 1;
    }
    h4 {
      margin: 0 0 0.75rem 0;
      font-size: 1.1rem;
      font-weight: 700;
    }
    .reasons {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .tag {
      background: rgba(255,255,255,0.05); /* Subtle dark mode tag bg */
      border: 1px solid rgba(255,255,255,0.1);
      padding: 0.25rem 0.6rem;
      border-radius: 20px; /* Pill shape */
      font-size: 0.75rem;
      color: #ccc;
      font-weight: 300;
    }
  `]
})
export class SimilarCountriesComponent implements OnChanges {
  @Input({ required: true }) country!: Country;
  @Input({ required: true }) allCountries!: Country[];

  private similarityService = inject(SimilarityService);
  similar: SimilarityMetrics[] = [];

  ngOnChanges() {
    if (this.country && this.allCountries) {
      this.similar = this.similarityService.getSimilarCountries(this.country, this.allCountries);
    }
  }
}
