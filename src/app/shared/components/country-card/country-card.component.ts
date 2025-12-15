import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Country } from '../../../core/models/country.model';

@Component({
  selector: 'app-country-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <a [routerLink]="['/country', country.cca3]" class="card">
      <div class="flag-container">
        <img [src]="country.flags.png" [alt]="country.flags.alt || country.name.common" loading="lazy">
      </div>
      <div class="content">
        <h2>{{ country.name.common }}</h2>
        <p><span class="label">Población:</span> <strong>{{ country.population | number }}</strong></p>
        <p><span class="label">Región:</span> <strong>{{ country.region }}</strong></p>
        <p><span class="label">Capital:</span> <strong>{{ country.capital?.[0] || 'N/A' }}</strong></p>
      </div>
    </a>
  `,
  styles: [`
    .card {
      display: block;
      background: var(--element-bg, #fff);
      border-radius: 8px; /* Slightly more rounded */
      box-shadow: 0 4px 6px rgba(0,0,0,0.3); /* Deeper shadow */
      overflow: hidden;
      text-decoration: none;
      color: inherit;
      transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
      height: 100%;
      display: flex; /* Flex to fix footer alignment if needed, or column */
      flex-direction: column;
    }
    .card:hover {
      transform: translateY(-8px);
      box-shadow: 0 12px 20px rgba(0,0,0,0.4); /* Much deeper on hover */
    }
    .flag-container {
      height: 160px;
      overflow: hidden;
      border-bottom: 1px solid rgba(255,255,255,0.05);
      flex-shrink: 0;
    }
    .flag-container img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .content {
      padding: 1.5rem;
      flex-grow: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-start; /* items at top */
    }
    h2 {
      margin-top: 0;
      margin-bottom: 1.25rem;
      font-size: 1.4rem; /* Larger title */
      font-weight: 800;
      letter-spacing: 0.5px;
    }
    p {
      margin: 0.4rem 0;
      font-size: 0.95rem;
      color: #ccc; /* Slightly muted for labels */
      display: flex;
      justify-content: space-between; /* Separate label and value */
    }
    strong {
      font-weight: 600;
      color: var(--text-color); /* Bright value */
      display: block;
    }
    .label {
      font-weight: 300;
      opacity: 0.8;
    }
  `]
})
export class CountryCardComponent {
  @Input({ required: true }) country!: Country;
}
