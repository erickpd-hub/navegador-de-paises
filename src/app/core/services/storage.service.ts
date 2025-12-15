import { Injectable, signal } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class StorageService {
    private readonly KEY = 'country_favorites';

    // Expose as a signal for reactivity
    favorites = signal<Set<string>>(this.loadFavorites());

    private loadFavorites(): Set<string> {
        const stored = localStorage.getItem(this.KEY);
        return stored ? new Set(JSON.parse(stored)) : new Set();
    }

    isFavorite(cca3: string): boolean {
        return this.favorites().has(cca3);
    }

    toggleFavorite(cca3: string): void {
        const current = new Set(this.favorites());
        if (current.has(cca3)) {
            current.delete(cca3);
        } else {
            current.add(cca3);
        }
        this.favorites.set(current);
        this.save();
    }

    private save(): void {
        localStorage.setItem(this.KEY, JSON.stringify(Array.from(this.favorites())));
    }
}
