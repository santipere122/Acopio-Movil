import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { IonicModule } from '@ionic/angular'; // ✅ AÑADIR
import { importProvidersFrom } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';

import { addIcons } from 'ionicons';
import { home, eyeOutline, eyeOffOutline, personOutline, lockClosedOutline } from 'ionicons/icons';

addIcons({ home, eyeOutline, eyeOffOutline, personOutline, lockClosedOutline });

document.documentElement.classList.add('ion-palette-dark');

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },

    // ✅ ESTE ES EL FIX CLAVE (carga estilos/funcionalidad en builds)
    importProvidersFrom(IonicModule.forRoot({ mode: 'md' })),

    // puedes dejarlo, no estorba:
    provideIonicAngular(),

    importProvidersFrom(HttpClientModule),
    provideRouter(routes, withPreloading(PreloadAllModules)),
  ],
});
