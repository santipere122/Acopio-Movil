import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { IonicModule, AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AcopiosService } from '../services/acopios';
import { Platform } from '@ionic/angular';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

import { addIcons } from 'ionicons';
import {
  checkmarkCircleOutline,
  closeCircleOutline,
  navigateOutline,
  saveOutline,
  trashOutline
} from 'ionicons/icons';

interface Acopio {
  id: number;
  fecha: string;
  cliente: string;
  direccion: string;
  ultimaVisita: string;
  horaRecogida: string;
  intervalo: number;
  chofer: string;
  estado: string;

  latitud?: number | null;
  longitud?: number | null;
  codigoPostal?: string | null;

  mostrarDetalles?: boolean;
}

@Component({
  selector: 'app-tab1',
  templateUrl: './tab1.page.html',
  styleUrls: ['./tab1.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class Tab1Page implements OnInit {

  acopios: Acopio[] = [];
  mostrarModalCompletar = false;
  mostrarModalAnular = false;
  searchTerm = '';
  mostrarMapaFlotante = false;
  mapSafeUrl: SafeResourceUrl | null = null;

private hoy!: string;

private getHoyLocalYYYYMMDD(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
  private idChofer = localStorage.getItem('id_chofer') || '';
  acopioSeleccionado: Acopio | null = null;
  formCompletar = { monto: 0, cantidad: 0, intervalo: 0 };
  formAnular = { intervalo: 0 };

  estadoMap: { [key: number]: string } = {
    0: 'Pendiente',
    1: 'Realizado',
    2: 'Reasignado'
  };

  constructor(
    private acopiosService: AcopiosService,
    private alertCtrl: AlertController,
    private sanitizer: DomSanitizer,
    private platform: Platform,
  ) {
    addIcons({
      checkmarkCircleOutline,
      closeCircleOutline,
      navigateOutline,
      saveOutline,
      trashOutline
    });
  }

  ngOnInit() {
    this.hoy = this.getHoyLocalYYYYMMDD();
    this.cargarAcopios();
  }

 ionViewWillEnter() {
  this.hoy = this.getHoyLocalYYYYMMDD();
  this.cargarAcopios();
}


  // CARGA (fecha=HOY + chofer + search)
 cargarAcopios() {
  this.idChofer = localStorage.getItem('id_chofer') || '';
  this.acopiosService.getAcopios(this.hoy, this.searchTerm, this.idChofer).subscribe({
    next: (data) => {
      this.acopios = (data || [])
        .filter((a: any) => Number(a.Estado) === 0)
        .map((a: any) => ({
          id: a.id_acopio,
          fecha: this.formatearFechaUS(a.Fecha),
          ultimaVisita: this.formatearFechaUS(a.Cliente_Fecha_ultima_visita),
          cliente: a.Cliente_Nombre,
          direccion: a.direccion,
          horaRecogida: a.Cliente_Hora_de_Recogida ?? '',
          intervalo: a.Cliente_Intervalo_de_visita,
          chofer: a.Chofer_Nombre,
          estado: this.estadoMap[a.Estado] || 'Desconocido',
          mostrarDetalles: false,
          latitud: a.latitud ?? null,
          longitud: a.longitud ?? null,
          codigoPostal: a.codigo_postal ?? null
        }))
        .sort((x, y) => (x.horaRecogida || '').localeCompare(y.horaRecogida || ''));
    },
    error: (err) => console.error('Error cargando acopios', err)
  });
}
  // BUSCADOR
  onSearchInput(ev: any) {
    const value = (ev?.detail?.value ?? '').toString();
    this.searchTerm = value.trim();
    this.cargarAcopios();
  }

  onSearchClear() {
    this.searchTerm = '';
    this.cargarAcopios();
  }
  // COMPLETAR
  completarAcopio(a: Acopio) {
    this.acopioSeleccionado = a;
    this.formCompletar = { monto: 0, cantidad: 0, intervalo: a.intervalo };
    this.mostrarModalCompletar = true;
  }

  guardarCompletar() {
    if (!this.acopioSeleccionado) return;

    const payload = {
      id_acopio: this.acopioSeleccionado.id,
      monto_pagar: this.formCompletar.monto,
      cantidad: this.formCompletar.cantidad,
      intervalo: this.formCompletar.intervalo,
      fecha: this.hoy
    };

    this.acopiosService.completarAcopio(payload).subscribe({
     next: () => {
        const id = this.acopioSeleccionado!.id;
        this.acopios = this.acopios.filter(x => x.id !== id); // ✅ lo saca del listado
        this.mostrarModalCompletar = false;
        this.cargarAcopios();
      },
      error: (err) => {
        console.error(err);
        alert('Error al completar el acopio');
      }
    });
  }

  cerrarModalCompletar() {
    this.mostrarModalCompletar = false;
  }

  // ANULAR
  anularAcopio(a: Acopio) {
    this.acopioSeleccionado = a;
    this.formAnular = { intervalo: a.intervalo };
    this.mostrarModalAnular = true;
  }

  guardarAnular() {
    if (!this.acopioSeleccionado) return;

    const payload = {
      id_acopio: this.acopioSeleccionado.id,
      fecha: this.hoy,
      intervalo: this.formAnular.intervalo ?? null
    };

    this.acopiosService.anularAcopio(payload).subscribe({
      next: () => {
         const id = this.acopioSeleccionado!.id;
        this.acopios = this.acopios.filter(x => x.id !== id); // ✅ lo saca del listado
        this.mostrarModalAnular = false;
        this.cargarAcopios();
      },
      error: (err) => {
        console.error(err);
        alert('Error al Reasignar el acopio');
      }
    });
  }

  cerrarModalAnular() {
    this.mostrarModalAnular = false;
  }
  // MAPS
  // MAPS
 async abrirMaps(a: Acopio) {
  let url: string | null = null;

  const lat = a.latitud;
  const lng = a.longitud;

  if (lat != null && lng != null && !isNaN(Number(lat)) && !isNaN(Number(lng))) {
    url = `https://www.google.com/maps?q=${lat},${lng}&output=embed`;
  } else {
    const dir = (a.direccion || '').trim();
    if (dir.length >= 5) {
      const extra = a.codigoPostal ? ` ${a.codigoPostal}` : '';
      const query = encodeURIComponent(`${dir}${extra}`);
      url = `https://www.google.com/maps?q=${query}&output=embed`;
    }
  }

  if (!url) {
    const alert = await this.alertCtrl.create({
      header: 'Ubicación no disponible',
      message: 'Este acopio no tiene coordenadas ni dirección válida.',
      buttons: ['OK']
    });
    await alert.present();
    return;
  }

  // 📲 TABLET → mapa flotante
   if (this.esTablet()) {
    this.mapSafeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
    this.mostrarMapaFlotante = true;
    return;
  }

  // 📱 CELULAR → Google Maps externo
  window.open(url.replace('&output=embed', ''), '_blank');
}
  // UTILIDADES
  formatearFechaUS(fecha: string): string {
    if (!fecha) return '';
    const d = new Date(fecha);
    return d.toLocaleDateString('en-US');
  }

  handleReorder(event: any) {
    const movedItem = this.acopios.splice(event.detail.from, 1)[0];
    this.acopios.splice(event.detail.to, 0, movedItem);
    event.detail.complete();
  }

  esTablet(): boolean {
  return this.platform.width() >= 768;
}

cerrarMapaFlotante() {
  this.mostrarMapaFlotante = false;
  this.mapSafeUrl = null;
}
}
