import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./features/country-list/country-list.component').then(m => m.CountryListComponent),
        title: 'Country Explorer'
    },
    {
        path: 'favorites',
        loadComponent: () => import('./features/country-list/country-list.component').then(m => m.CountryListComponent),
        title: 'My Favorites'
    },
    {
        path: 'country/:code',
        loadComponent: () => import('./features/country-detail/country-detail.component').then(m => m.CountryDetailComponent),
        title: 'Country Details'
    },
    { path: '**', redirectTo: '' }
];
