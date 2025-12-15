import { Injectable, signal, effect } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class ThemeService {
    theme = signal<'light' | 'dark'>('dark');

    constructor() {
        // Load from local storage or default to dark
        const savedTheme = localStorage.getItem('theme') as 'light' | 'dark';
        if (savedTheme) {
            this.theme.set(savedTheme);
        }

        // Apply theme whenever it changes
        effect(() => {
            const currentTheme = this.theme();
            localStorage.setItem('theme', currentTheme);

            if (currentTheme === 'light') {
                document.body.classList.add('light-mode');
            } else {
                document.body.classList.remove('light-mode');
            }
        });
    }

    toggleTheme() {
        const newTheme = this.theme() === 'dark' ? 'light' : 'dark';

        // Use View Transition API if available
        if (!(document as any).startViewTransition) {
            this.theme.set(newTheme);
            return;
        }

        (document as any).startViewTransition(() => {
            this.theme.set(newTheme);
            // Force synchronous DOM update for the transition snapshot
            if (newTheme === 'light') {
                document.body.classList.add('light-mode');
            } else {
                document.body.classList.remove('light-mode');
            }
        });
    }
}
