import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { OwnerGuard } from './core/guards/owner.guard';


export const routes: Routes = [
    {
        path: 'home',
        loadComponent: () => 
            import('./pages/home/home.component').then(m => m.HomeComponent) 
    },
    {
        path: 'apartments',
        loadComponent: () => 
            import('./pages/apartments/apartments.component').then(m => m.ApartmentsComponent) 
    },
    {
        path: 'apartments/:id',
        loadComponent: () =>
            import('./pages/apartment-pages/apartment-view-page/apartment-view-page.component')
            .then(m => m.ApartmentViewPageComponent)
    },
    /*{
        path: 'apartments/:id/edit',
        loadComponent: () =>
            import('./pages/apartment-pages/apartment-edit-page/apartment-edit-page.component')
            .then(m => m.ApartmentEditPageComponent),
            canActivate: [OwnerGuard]
    },*/
    {
        path: 'auth',
        outlet: 'modal', // <- ez a kulcs!
        loadComponent: () =>
            import('./pages/auth/auth.component').then(m => m.AuthComponent)
    },
    {
        path: 'forgot-password',
        outlet: 'modal',
        loadComponent: () =>
            import('./pages/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent)
    },
    {
        path: 'settings',
        children: [
            {
                path: '',
                loadComponent: () =>
                    import('./pages/settings/settings.component').then(m => m.SettingsComponent)
            },
            {
                path: 'personal-info',
                loadComponent: () =>
                    import('./pages/settings/personal-info/personal-info.component').then(m => m.PersonalInfoComponent)
            },
            {
                path: 'change-password',
                loadComponent: () =>
                    import('./pages/settings/change-password/change-password.component').then(m => m.ChangePasswordComponent)
            },
            {
                path: 'linked-accounts',
                loadComponent: () =>
                    import('./pages/settings/linked-accounts/linked-accounts.component').then(m => m.LinkedAccountsComponent)
            },
            {
                path: 'delete-account',
                loadComponent: () =>
                    import('./pages/settings/delete-account/delete-account.component').then(m => m.DeleteAccountComponent)
            }
        ]
    },
    {
        path: 'add-listing-new',
        loadComponent: () =>
            import('./pages/add-listing/add-listing-form/add-listing-form.component').then(m => m.AddListingFormComponent),
            canActivate: [AuthGuard]
    },
    {
        path: 'favorites',
        loadComponent: () =>
            import('./pages/favorites/favorites.component').then(m => m.FavoritesComponent),
            canActivate: [AuthGuard]
    },
    {
        path: 'messages',
        loadComponent: () =>
            import('./pages/messages/messages.component').then(m => m.MessagesComponent),
            canActivate: [AuthGuard]
    },
    {
        path: 'my-listings',
        loadComponent: () =>
            import('./pages/my-listings/my-listings.component').then(m => m.MyListingsComponent),
            canActivate: [AuthGuard]
    },
    {
        path: '',
        redirectTo: '/home',
        pathMatch: 'full'
    },
    {
        path: '**',
        redirectTo: '/home',
    }
];
