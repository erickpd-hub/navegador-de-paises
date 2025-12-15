import { Component, Input, OnChanges, SimpleChanges, computed, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { Country } from '../../core/models/country.model';

@Component({
  selector: 'app-country-stats-chart',
  standalone: true,
  imports: [CommonModule, DecimalPipe],
  template: `
    <div class="chart-container" *ngIf="stats().valid">
      <h3>
        <span class="icon"></span>
        Comparación Regional
        <span class="subtitle">(vs {{ regionName() }} Max)</span>
      </h3>
      
      <div class="chart-row">
        <div class="label-row">
          <span class="label">Población</span>
          <span class="value">{{ stats().popValue | number }}</span>
        </div>
        <div class="bar-track">
          <div class="bar population-bar" [style.width.%]="stats().popPct"></div>
        </div>
        <div class="max-label">Max: {{ stats().popMax | number }}</div>
      </div>

      <div class="chart-row">
        <div class="label-row">
          <span class="label">Area (km²)</span>
          <span class="value">{{ stats().areaValue | number }}</span>
        </div>
        <div class="bar-track">
          <div class="bar area-bar" [style.width.%]="stats().areaPct"></div>
        </div>
        <div class="max-label">Max: {{ stats().areaMax | number }}</div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      margin: 2rem 0;
      padding: 1.5rem;
      background: var(--element-bg);
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    h3 {
      font-size: 1.1rem;
      margin: 0 0 1.5rem 0;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .icon {
      font-size: 1.2rem;
    }
    .subtitle {
      font-size: 0.85rem;
      font-weight: 400;
      color: #888;
      margin-left: auto;
    }
    .chart-row {
      margin-bottom: 1.5rem;
    }
    .chart-row:last-child {
      margin-bottom: 0;
    }
    .label-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.5rem;
      font-size: 0.9rem;
      font-weight: 600;
    }
    .value {
      color: var(--text-color);
    }
    .bar-track {
      height: 12px;
      background: rgba(128, 128, 128, 0.2);
      border-radius: 6px;
      overflow: hidden;
      margin-bottom: 0.25rem;
    }
    .bar {
      height: 100%;
      border-radius: 6px;
      transition: width 1s cubic-bezier(0.22, 1, 0.36, 1);
      width: 0; /* Animate from 0 */
    }
    .population-bar {
      background: linear-gradient(90deg, #4facfe 0%, #00f2fe 100%);
    }
    .area-bar {
      background: linear-gradient(90deg, #43e97b 0%, #38f9d7 100%);
    }
    .max-label {
      font-size: 0.75rem;
      color: #888;
      text-align: right;
    }
  `]
})
export class CountryStatsChartComponent implements OnChanges {
  @Input({ required: true }) country!: Country;
  @Input({ required: true }) allCountries: Country[] = [];

  regionName = signal('');

  // Computed stats for the UI
  stats = signal({ valid: false, popValue: 0, popMax: 0, popPct: 0, areaValue: 0, areaMax: 0, areaPct: 0 });

  ngOnChanges(changes: SimpleChanges) {
    if (changes['country'] || changes['allCountries']) {
      this.calculateStats();
    }
  }

  private calculateStats() {
    if (!this.country || !this.allCountries.length) return;

    this.regionName.set(this.country.region);
    const regionCountries = this.allCountries.filter(c => c.region === this.country.region);

    if (regionCountries.length === 0) return;

    // Calculate Population Stats
    const popValue = this.country.population;
    const popMax = Math.max(...regionCountries.map(c => c.population));
    const popPct = popMax > 0 ? (popValue / popMax) * 100 : 0;

    // Calculate Area Stats
    const areaValue = this.country.area;
    const areaMax = Math.max(...regionCountries.map(c => c.area));
    const areaPct = areaMax > 0 ? (areaValue / areaMax) * 100 : 0;

    this.stats.set({
      valid: true,
      popValue,
      popMax,
      popPct: Math.max(popPct, 1), // Ensure at least a sliver shows
      areaValue,
      areaMax,
      areaPct: Math.max(areaPct, 1)
    });
  }
}
