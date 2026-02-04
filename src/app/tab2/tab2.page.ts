import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AcopiosService } from '../services/acopios';

type FiltroEstado =
  | 'NO_PENDIENTES'
  | 'Todos'
  | 'Pendiente'
  | 'Realizado'
  | 'Reasignado';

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
  mostrarDetalles?: boolean;
}

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class Tab2Page {
fechaSeleccionada!: string;

private getHoyLocalYYYYMMDD(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

  acopios: Acopio[] = [];
  acopiosFiltrados: Acopio[] = [];

  mostrarFecha = false;
  private idChofer = localStorage.getItem('id_chofer') || '';
  filtroEstado: FiltroEstado = 'NO_PENDIENTES';

  estadoMap: { [key: number]: string } = {
    0: 'Pendiente',
    1: 'Realizado',
    2: 'Reasignado'
  };

  constructor(private acopiosService: AcopiosService) {}

  ionViewWillEnter() {
  this.idChofer = localStorage.getItem('id_chofer') || '';
  if (!this.fechaSeleccionada) {
    this.fechaSeleccionada = this.getHoyLocalYYYYMMDD();
  } else {
     this.fechaSeleccionada = this.getHoyLocalYYYYMMDD();
  }
  this.cargarPorFecha();
}


  cargarPorFecha() {
    // ✅ PASAMOS idChofer para filtrar en backend
    this.acopiosService.getAcopios(this.fechaSeleccionada, '', this.idChofer).subscribe({
      next: (data) => {
        this.acopios = (data || [])
          .map(a => ({
            id: a.id_acopio,
            fecha: this.formatearFechaUS(a.Fecha),
            ultimaVisita: this.formatearFechaUS(a.Cliente_Fecha_ultima_visita),
            cliente: a.Cliente_Nombre,
            direccion: a.direccion,
            horaRecogida: a.Cliente_Hora_de_Recogida ?? '',
            intervalo: a.Cliente_Intervalo_de_visita,
            chofer: a.Chofer_Nombre,
            estado: this.estadoMap[a.Estado] || 'Desconocido',
            mostrarDetalles: false
          }))
          .sort((a, b) => (a.horaRecogida || '').localeCompare(b.horaRecogida || ''));

        this.aplicarFiltroEstado();
      },
      error: (err) => console.error(err)
    });
  }

  // ====== FECHA ======
  onFechaChange(event: any) {
    const raw = event?.detail?.value;
    const value = Array.isArray(raw) ? raw[0] : raw;
    if (!value) return;

    this.fechaSeleccionada = String(value).split('T')[0];
    this.cargarPorFecha();
    this.mostrarFecha = false;
  }

  toggleFecha() {
    this.mostrarFecha = !this.mostrarFecha;
  }

  irAHoy(ev?: Event) {
    ev?.stopPropagation();
    const hoy = this.getHoyLocalYYYYMMDD();
    this.fechaSeleccionada = hoy;
    this.cargarPorFecha();
    this.mostrarFecha = false;
  }

  esHoy(): boolean {
    const hoy = this.getHoyLocalYYYYMMDD();
    return this.fechaSeleccionada === hoy;
  }

  onEstadoChange(event: any) {
    const v = event?.detail?.value as FiltroEstado | undefined;
    if (!v) return;
    this.filtroEstado = v;
    this.aplicarFiltroEstado();
  }

  private aplicarFiltroEstado() {
    const estado = this.filtroEstado;
    if (estado === 'Todos') {
      this.acopiosFiltrados = [...this.acopios];
      return;
    }
    if (estado === 'NO_PENDIENTES') {
      this.acopiosFiltrados = this.acopios.filter(a => (a.estado || '') !== 'Pendiente');
      return;
    }
    this.acopiosFiltrados = this.acopios.filter(a => (a.estado || '') === estado);
  }

  badgeColor(estado: string): string {
    const e = (estado || '').toLowerCase().trim();
    if (e === 'pendiente') return 'success';
    if (e === 'realizado') return 'warning';
    if (e === 'reasignado') return 'medium';
    return 'medium';
  }

  formatearFechaUS(fecha: string): string {
    if (!fecha) return '';
    const [y, m, d] = fecha.split('-').map(Number);
    const local = new Date(y, m - 1, d);
    return local.toLocaleDateString('en-US');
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
}
