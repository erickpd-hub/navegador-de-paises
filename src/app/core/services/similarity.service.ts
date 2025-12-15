import { Injectable } from '@angular/core';
import { Country, SimilarityMetrics } from '../models/country.model';

@Injectable({
    providedIn: 'root'
})
export class SimilarityService {

    private readonly WEIGHT_REGION = 0.4;
    private readonly WEIGHT_SUBREGION = 0.3;
    private readonly WEIGHT_POPULATION = 0.15;
    private readonly WEIGHT_AREA = 0.15;
    private readonly BONUS_LANGUAGE = 0.1;

    getSimilarCountries(target: Country, allCountries: Country[]): SimilarityMetrics[] {
        if (!allCountries || allCountries.length === 0) return [];

        return allCountries
            .filter(c => c.cca3 !== target.cca3) // Exclude self
            .map(c => this.calculateScore(target, c))
            .sort((a, b) => b.score - a.score)
            .slice(0, 3);
    }

    private calculateScore(target: Country, candidate: Country): SimilarityMetrics {
        let score = 0;
        const reasons: string[] = [];

        // Region (Categorical)
        if (target.region === candidate.region) {
            score += this.WEIGHT_REGION;
            reasons.push(`Misma región: ${target.region}`);
        }


        if (target.subregion && target.subregion === candidate.subregion) {
            score += this.WEIGHT_SUBREGION;
            reasons.push(`Misma sub-región: ${target.subregion}`);
        }


        const popScore = this.calculateNumericalSimilarity(target.population, candidate.population);
        score += popScore * this.WEIGHT_POPULATION;
        if (popScore > 0.8) reasons.push('Población similar');

        // Area (Numerical)
        const areaScore = this.calculateNumericalSimilarity(target.area, candidate.area);
        score += areaScore * this.WEIGHT_AREA;
        if (areaScore > 0.8) reasons.push('Área similar');


        if (target.languages && candidate.languages) {
            const targetLangs = Object.values(target.languages);
            const candLangs = Object.values(candidate.languages);
            const common = targetLangs.filter(l => candLangs.includes(l));
            if (common.length > 0) {
                score += Math.min(common.length * this.BONUS_LANGUAGE, 0.3);
                reasons.push(`Idiomas compartidos: ${common.slice(0, 2).join(', ')}`);
            }
        }

        return {
            country: candidate,
            score,
            reasons
        };
    }


    private calculateNumericalSimilarity(val1: number, val2: number): number {
        if (val1 === val2) return 1;
        if (val1 === 0 || val2 === 0) return 0;

        // Logarithmic scale is better for countries (China vs Vatican)
        const log1 = Math.log10(val1 + 1);
        const log2 = Math.log10(val2 + 1);
        const maxVal = Math.max(log1, log2);
        if (maxVal === 0) return 1;

        const diff = Math.abs(log1 - log2);
        // Normalize difference relative to the magnitude?
        // Just simple 1 - diff/maxVal works well for log-log
        return Math.max(0, 1 - (diff / maxVal));
    }
}
