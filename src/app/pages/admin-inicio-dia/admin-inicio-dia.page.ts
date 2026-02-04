import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { IonicModule, AlertController, LoadingController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AcopiosService } from 'src/app/services/acopios';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { playCircleOutline, calendarOutline } from 'ionicons/icons';

@Component({
  selector: 'app-admin-inicio-dia',
  templateUrl: './admin-inicio-dia.page.html',
  styleUrls: ['./admin-inicio-dia.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminInicioDiaPage {

  fechaSeleccionada = new Date().toISOString().split('T')[0];
  mostrarFecha = false;

  constructor(
    private acopiosService: AcopiosService,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private router: Router
  ) {
    addIcons({ playCircleOutline, calendarOutline });
  }

  toggleFecha() {
    this.mostrarFecha = !this.mostrarFecha;
  }

  onFechaChange(event: any) {
    const raw = event?.detail?.value;
    const value = Array.isArray(raw) ? raw[0] : raw;
    if (!value) return;

    this.fechaSeleccionada = String(value).split('T')[0];
    this.mostrarFecha = false;
  }

  formatearFechaLargaES(fecha: string): string {
    if (!fecha) return '';
    const [y, m, d] = fecha.split('-').map(Number);
    const local = new Date(y, m - 1, d);
    return local.toLocaleDateString('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  irAHoy(ev?: Event) {
    ev?.stopPropagation();
    this.fechaSeleccionada = new Date().toISOString().split('T')[0];
    this.mostrarFecha = false;
  }

  async iniciarDia() {
    const confirm = await this.alertCtrl.create({
      header: 'Iniciar día',
      message: `Esto inicializará los acopios para la fecha: ${this.formatearFechaLargaES(this.fechaSeleccionada)}  ¿Continuar?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Iniciar',
          role: 'confirm',
          handler: async () => {
            const loading = await this.loadingCtrl.create({ message: 'Inicializando acopios...' });
            await loading.present();

            this.acopiosService.iniciarDiaAuto({ fecha: this.fechaSeleccionada }).subscribe({
              next: async () => {
                await loading.dismiss();
                const ok = await this.alertCtrl.create({
                  header: 'Listo',
                  message: 'Acopios inicializados con éxito.',
                  buttons: [
                        {
                          text: 'OK',
                          handler: () => {
                            this.router.navigate(['/admin-tabs/acopios'], { replaceUrl: true });
                          }
                        }
                      ]
                });
                await ok.present();
              },
              error: async (err) => {
                console.error(err);
                await loading.dismiss();
                const a = await this.alertCtrl.create({
                  header: 'Error',
                  message: 'No se pudo inicializar. Revisa el servidor.',
                  buttons: ['OK']
                });
                await a.present();
              }
            });
          }
        }
      ]
    });

    await confirm.present();
  }
}
