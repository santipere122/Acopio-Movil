import { Component, EnvironmentInjector, inject } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { AlertController } from '@ionic/angular';
import {
  listOutline,
  timeOutline,
  logOutOutline,
  calendarOutline,
  chevronDownOutline,
  chevronUpOutline,
  todayOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
})
export class TabsPage {
  public environmentInjector = inject(EnvironmentInjector);

constructor(
  private router: Router,
  private alertCtrl: AlertController
) {
addIcons({
      listOutline,
      timeOutline,
      logOutOutline,
      calendarOutline,
      chevronDownOutline,
      chevronUpOutline,
      todayOutline
    });}

  ionViewWillEnter() {
    const selectedTab = document.querySelector('ion-tab-button[tab="logout"]');
    selectedTab?.addEventListener('click', () => this.logout());
  }

 async logout() {
    const alert = await this.alertCtrl.create({
      header: 'Cerrar sesión',
      message: '¿Seguro que deseas salir de la aplicación?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Salir',
          role: 'destructive',
          handler: () => {
            // ✅ mejor que localStorage.clear()
            localStorage.removeItem('token');
            localStorage.removeItem('role');
            localStorage.removeItem('id_chofer');
            localStorage.removeItem('id_camion');

            this.router.navigate(['/login'], { replaceUrl: true });
          }
        }
      ]
    });

    await alert.present();
  }

}
