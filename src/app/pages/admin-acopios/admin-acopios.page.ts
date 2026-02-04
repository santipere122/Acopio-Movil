import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit, ViewChild } from '@angular/core';
import { IonicModule, AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AcopiosService } from 'src/app/services/acopios';
import { Platform } from '@ionic/angular';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { addIcons } from 'ionicons';
import {
  addCircleOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  navigateOutline,
  saveOutline,
  trashOutline,
  closeOutline,
  createOutline,
  swapHorizontalOutline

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
  idChofer?: number | null;
  idCamion?: number | null;
  latitud?: number | null;
  longitud?: number | null;
  codigoPostal?: string | null;
  mostrarDetalles?: boolean;
  monto_pagar?: string | null;
  cantidad?: number | null;
}

interface Cliente {
  id_cliente: number;
  Nombre?: string;
  nombre?: string;
  Cliente_Nombre?: string;
  Direccion: string;
}

interface Chofer {
  id_chofer: number;
  Nombre?: string;
  Chofer_Nombre?: string;
}

interface Camion {
  id_camion: number;
  Identificador?: string;
  Camion_Identificador?: string;
}

interface FormCompletar {
  monto: number | null;
  cantidad: number | null;
  intervalo: number | null;
}

interface FormReasignar {
  intervalo: number | null;
}


type EstadoFiltro = 'Todos' | 'Pendiente' | 'Realizado' | 'Reasignado';
type ChoferFiltro = 'Todos' | string;

@Component({
  selector: 'app-admin-acopios',
  templateUrl: './admin-acopios.page.html',
  styleUrls: ['./admin-acopios.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminAcopiosPage implements OnInit {

  acopios: Acopio[] = [];
  acopiosFiltrados: Acopio[] = [];
  choferes: string[] = [];
  filtroEstado: EstadoFiltro = 'Pendiente';
  filtroChofer: ChoferFiltro = 'Todos';
  mostrarModalCompletar = false;
  mostrarModalReasignar = false;
  searchTerm = '';
  mostrarModalAgregar = false;
  clientes: Cliente[] = [];
  clientesFiltrados: Cliente[] = [];
  cargandoClientes = false;
  clienteSearch = '';
 formAgregar = {
  id_cliente: null as number | null,
  fecha: this.getHoyLocalYYYYMMDD()
  };
modalKey = 0;
mostrarModalEditar = false;
choferesData: Chofer[] = [];
camionesData: Camion[] = [];
formEditar = {
  id_chofer: null as number | null,
  id_camion: null as number | null,
  hora_de_recogida: '' as string
};
mostrarPickerFecha = false;
mostrarModalCorregirRealizado = false;
mostrarModalCorregirReasignado = false;
clienteQuery = '';
clienteSeleccionado: any = null;
selectInterface: 'popover' | 'alert' = 'alert';
mostrarPopoverClientes = false;
popoverEvent: any = null;
clientesFiltradosPopover: any[] = [];
mostrarMapaFlotante = false;
mapSafeUrl: SafeResourceUrl | null = null;


private hoy = this.getHoyLocalYYYYMMDD();

  acopioSeleccionado: Acopio | null = null;
formCompletar: FormCompletar = {
  monto: null,
  cantidad: null,
  intervalo: null
};

formReasignar: FormReasignar = {
  intervalo: null
};
  estadoMap: { [key: number]: string } = {
    0: 'Pendiente',
    1: 'Realizado',
    2: 'Reasignado'
  };

formCorregirRealizado: { monto_pagar: string | null; cantidad: number | null; intervalo: number | null } = {
  monto_pagar: null,
  cantidad: null,
  intervalo: null
};

formCorregirReasignado: { intervalo: number | null } = {
  intervalo: null
};

  constructor(
    private acopiosService: AcopiosService,
    private alertCtrl: AlertController,
    private sanitizer: DomSanitizer,
    private platform: Platform,

  ) {

    addIcons({
      addCircleOutline,
      checkmarkCircleOutline,
      closeCircleOutline,
      navigateOutline,
      saveOutline,
      trashOutline,
      closeOutline,
      createOutline,
      swapHorizontalOutline

    });
  }

  ngOnInit() {
    this.cargarAcopios();
  }

  ionViewWillEnter() {
    this.cargarAcopios();
  }
  cargarAcopios() {
    this.acopiosService.getAcopios(this.hoy, this.searchTerm).subscribe({
      next: (data) => {
        this.acopios = (data || []).map(a => ({
          id: a.id_acopio,
          fecha: this.formatearFechaUS(a.Fecha),
          ultimaVisita: this.formatearFechaUS(a.Cliente_Fecha_ultima_visita),
          cliente: a.Cliente_Nombre,
          direccion: a.direccion,
          horaRecogida: a.Cliente_Hora_de_Recogida ?? '',
          intervalo: a.Cliente_Intervalo_de_visita,
          chofer: (a.Chofer_Nombre ?? '').toString().trim(),
          estado: this.estadoMap[a.Estado] || 'Desconocido',
          mostrarDetalles: false,
          idChofer: a.chofer_id_chofer ?? null,
          idCamion: a.camion_id_camion ?? null,
          latitud: a.latitud ?? null,
          longitud: a.longitud ?? null,
          codigoPostal: a.codigo_postal ?? null,
          cantidad: a.Cantidad ?? a.cantidad ?? null,
          monto_pagar: a.Monto_Pagar ?? a.monto_pagar ?? null
        }));
        this.choferes = Array.from(
          new Set(this.acopios.map(x => (x.chofer || '').trim()).filter(Boolean))
        ).sort((a, b) => a.localeCompare(b));
        this.aplicarFiltros();
      },
      error: (err) => console.error('Error cargando acopios (admin)', err)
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

  // FILTROS
  onFiltroEstado(ev: any) {
    const v = (ev?.detail?.value ?? 'Todos') as EstadoFiltro;
    this.filtroEstado = v;
    this.aplicarFiltros();
  }

  onFiltroChofer(ev: any) {
    const v = (ev?.detail?.value ?? 'Todos') as ChoferFiltro;
    this.filtroChofer = v;
    this.aplicarFiltros();
  }

  aplicarFiltros() {
    let lista = [...this.acopios];

    if (this.filtroEstado !== 'Todos') {
      lista = lista.filter(a => a.estado === this.filtroEstado);
    }

    if (this.filtroChofer !== 'Todos') {
      lista = lista.filter(a => a.chofer === this.filtroChofer);
    }

  // ORDEN: chofer (agrupado) -> hora (asc)
lista.sort((a, b) => {
  const choferA = (a.chofer || '').trim().toLowerCase();
  const choferB = (b.chofer || '').trim().toLowerCase();

  const c = choferA.localeCompare(choferB);
  if (c !== 0) return c;

  // mismo chofer -> ordenar por hora real
  return this.horaToMinutos(a.horaRecogida) - this.horaToMinutos(b.horaRecogida);
});


    this.acopiosFiltrados = lista;
  }

  // BOTÓN AGREGAR
    agregarAcopio() {
    this.abrirModalAgregar();
  }

// COMPLETAR
completarAcopio(a: Acopio) {
  this.acopioSeleccionado = a;

  this.formCompletar = {
    monto: null,
    cantidad: null,
    intervalo: a.intervalo ?? null
  };

  this.mostrarModalCompletar = true;
}
guardarCompletar() {
  if (!this.acopioSeleccionado) return;

  const toNumberOrNull = (v: number | null): number | null => {
    if (v === null || v === undefined) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };

  const payload = {
    id_acopio: this.acopioSeleccionado.id,
    monto_pagar: toNumberOrNull(this.formCompletar.monto),
    cantidad: toNumberOrNull(this.formCompletar.cantidad),
    intervalo: toNumberOrNull(this.formCompletar.intervalo),
    fecha: this.hoy
  };

  this.acopiosService.completarAcopio(payload).subscribe({
    next: () => {
      this.acopioSeleccionado!.estado = 'Realizado';
      this.mostrarModalCompletar = false;
      this.aplicarFiltros();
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


// REASIGNAR
reasignarAcopio(a: Acopio) {
  this.acopioSeleccionado = a;

  // 👉 en vez de 0, null para que el input quede vacío
  this.formReasignar = {
    intervalo: null as any
  };

  this.mostrarModalReasignar = true;
}

guardarReasignar() {
  if (!this.acopioSeleccionado) return;

  const intervalo = this.formReasignar.intervalo;
  const intervaloNum =
    intervalo === null || intervalo === undefined ? null : Number(intervalo);

  if (intervaloNum !== null && intervaloNum <= 0) {
    alert('Ingresa un intervalo válido');
    return;
  }

  const payload = {
    id_acopio: this.acopioSeleccionado.id,
    fecha: this.hoy,
    intervalo: intervaloNum
  };

  this.acopiosService.anularAcopio(payload).subscribe({
    next: () => {
      this.acopioSeleccionado!.estado = 'Reasignado';
      this.mostrarModalReasignar = false;
      this.aplicarFiltros();
    },
    error: (err) => {
      console.error(err);
      alert('Error al reasignar el acopio');
    }
  });
}
cerrarModalReasignar() {
  this.mostrarModalReasignar = false;
}
  // EDITAR

  editarAcopio(a: Acopio) {
    alert(`Editar acopio #${a.id} (pendiente de implementar)`);
  }

 async eliminarAcopio(a: Acopio) {
  const alert = await this.alertCtrl.create({
    header: 'Eliminar acopio',
    message: `¿Seguro que deseas eliminar el acopio #${a.id}? Esta acción no se puede deshacer.`,
    buttons: [
      { text: 'Cancelar', role: 'cancel' },
      {
        text: 'Eliminar',
        role: 'destructive',
        handler: () => {
          this.acopiosService.eliminarAcopio(a.id).subscribe({
            next: () => {
              // quitarlo localmente (más rápido) + refrescar filtros
              this.acopios = this.acopios.filter(x => x.id !== a.id);
              this.aplicarFiltros();
            },
            error: (err) => {
              console.error(err);
            }
          });
        }
      }
    ]
  });

  await alert.present();
}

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

    badgeColor(estado: string) {
      switch (estado) {
        case 'Pendiente': return 'success';
        case 'Realizado': return 'warning';
        case 'Reasignado': return 'danger';
        default: return 'medium';
      }
    }


  formatearFechaUS(fecha: string): string {
    if (!fecha) return '';
    const d = new Date(fecha);
    return d.toLocaleDateString('en-US');
  }
  private horaToMinutos(h: string): number {
  if (!h) return 99999;
  const limpio = h.toString().trim().toLowerCase().replace('.', ':');
  const match = limpio.match(/(\d{1,2})(?::(\d{1,2}))?/);
  if (!match) return 99999;
  let hh = parseInt(match[1], 10);
  let mm = match[2] ? parseInt(match[2], 10) : 0;
  if (limpio.includes('pm') && hh < 12) hh += 12;
  if (limpio.includes('am') && hh === 12) hh = 0;

  if (isNaN(hh) || isNaN(mm)) return 99999;
  return hh * 60 + mm;
}


  handleReorder(event: any) {
    const from = event.detail.from;
    const to = event.detail.to;

    const moved = this.acopiosFiltrados.splice(from, 1)[0];
    this.acopiosFiltrados.splice(to, 0, moved);
    const visiblesIds = this.acopiosFiltrados.map(x => x.id);
    const visiblesEnOrden: Acopio[] = [];
    for (const id of visiblesIds) {
      const found = this.acopios.find(x => x.id === id);
      if (found) visiblesEnOrden.push(found);
    }
    const noVisibles = this.acopios.filter(x => !visiblesIds.includes(x.id));
    this.acopios = [...visiblesEnOrden, ...noVisibles];

    event.detail.complete();
  }

    // ====== MODAL AGREGAR ======
abrirModalAgregar() {
  this.formAgregar = {
    id_cliente: null,
    fecha: this.getHoyLocalYYYYMMDD()
  };

  this.mostrarPickerFecha = false;
  this.clienteSearch = '';
  this.modalKey++;
  this.mostrarModalAgregar = true;

  if (this.clientes.length === 0) {
    this.cargandoClientes = true;
    this.acopiosService.getClientes().subscribe({
      next: (data) => {
        this.clientes = (data || []);
        this.clientesFiltrados = [...this.clientes];
        this.cargandoClientes = false;
      },
      error: (err) => {
        console.error('Error clientes', err);
        this.cargandoClientes = false;
      }
    });
  } else {
    this.clientesFiltrados = [...this.clientes];
  }
}

  cerrarModalAgregar() {
  this.mostrarModalAgregar = false;
  this.mostrarPickerFecha = false; // ✅ opcional pero recomendado
}

  // para el datepicker
onFechaAgregarChange(ev: any) {
  const raw = ev?.detail?.value;
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return;
  this.formAgregar.fecha = String(value).split('T')[0];
}


  // BUSCADOR CLIENTES (para el select)
onClienteSearch(ev: any) {
  const q = (ev?.target?.value || '').toString().trim().toLowerCase();

  if (!q) {
    this.clientesFiltrados = [...this.clientes];
    return;
  }

  this.clientesFiltrados = this.clientes.filter(c => {
    const nombre = (c.Nombre ?? '').toString().toLowerCase();
    const direccion = (c.Direccion ?? '').toString().toLowerCase();
    return nombre.includes(q) || direccion.includes(q);
  });
}

  // etiqueta bonita del cliente (ajusta si tu tabla usa otros nombres)
mapClienteLabel(c: any): string {
  const nombre = (c?.Nombre ?? '').toString().trim();
  const dir = (c?.Direccion ?? '').toString().trim();

  if (nombre && dir) return `${nombre}\n${dir}`;
  return nombre || dir || `Cliente #${c?.id_cliente ?? ''}`;
}

  async guardarAcopioEmergencia() {
    if (!this.formAgregar.id_cliente || !this.formAgregar.fecha) {
      const al = await this.alertCtrl.create({
        header: 'Faltan datos',
        message: 'Selecciona un cliente y una fecha.',
        buttons: ['OK']
      });
      await al.present();
      return;
    }

    this.acopiosService.crearAcopioEmergencia({
      id_cliente: this.formAgregar.id_cliente,
      fecha: this.formAgregar.fecha
    }).subscribe({
      next: async () => {
        this.mostrarModalAgregar = false;

        const ok = await this.alertCtrl.create({
          header: 'Listo',
          message: 'Acopio de emergencia creado con éxito.',
          buttons: ['OK']
        });
        await ok.present();
        this.cargarAcopios();
      },
      error: async (err) => {
        console.error(err);
        const al = await this.alertCtrl.create({
          header: 'Error',
          message: 'No se pudo crear el acopio de emergencia.',
          buttons: ['OK']
        });
        await al.present();
      }
    });
  }
abrirModalEditar(a: Acopio) {
  this.acopioSeleccionado = a;
  this.formEditar = {
    id_chofer: a.idChofer ?? null,
    id_camion: a.idCamion ?? null,
    hora_de_recogida: a.horaRecogida || ''
  };

  this.mostrarModalEditar = true;

  if (this.choferesData.length === 0) {
    this.acopiosService.getChoferes().subscribe({
      next: (data) => (this.choferesData = data || []),
      error: (e) => console.error('Error choferes', e)
    });
  }

  if (this.camionesData.length === 0) {
    this.acopiosService.getCamiones().subscribe({
      next: (data) => (this.camionesData = data || []),
      error: (e) => console.error('Error camiones', e)
    });
  }
}

cerrarModalEditar() {
  this.mostrarModalEditar = false;
}

guardarEditar() {
  if (!this.acopioSeleccionado) return;

  if (!this.formEditar.id_chofer || !this.formEditar.id_camion || !this.formEditar.hora_de_recogida) {
    alert('Completa chofer, camión y hora.');
    return;
  }

  const payload = {
    id_chofer: this.formEditar.id_chofer,
    id_camion: this.formEditar.id_camion,
    hora_de_recogida: this.formEditar.hora_de_recogida
  };

  this.acopiosService.editarChoferCamionAcopio(this.acopioSeleccionado.id, payload).subscribe({
    next: () => {
      const choferName =
      this.choferesData.find(x => x.id_chofer === payload.id_chofer)?.Chofer_Nombre ??
      this.choferesData.find(x => x.id_chofer === payload.id_chofer)?.Nombre ??
      this.acopioSeleccionado!.chofer;
      this.acopioSeleccionado!.chofer = choferName || this.acopioSeleccionado!.chofer;
      this.acopioSeleccionado!.horaRecogida = payload.hora_de_recogida;
      this.acopioSeleccionado!.idChofer = payload.id_chofer;
      this.acopioSeleccionado!.idCamion = payload.id_camion;
      this.mostrarModalEditar = false;
      this.aplicarFiltros();
    },
    error: (err) => {
      console.error(err);
      alert('Error al editar el acopio');
    }
  });
}

private getHoyLocalYYYYMMDD(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
setFechaHoy() {
  this.formAgregar.fecha = this.getHoyLocalYYYYMMDD();
}

formatearFechaLargaES(fechaISO: string): string {
  if (!fechaISO) return '';
  const d = new Date(`${fechaISO}T00:00:00`);
  return d.toLocaleDateString('es-ES', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

}

editarRealizado(a: Acopio) {
  this.acopioSeleccionado = a;

  this.formCorregirRealizado = {
    // si en tu modelo Acopio no existe monto_pagar/cantidad, déjalo null y listo
    monto_pagar: (a as any).monto_pagar ?? null,
    cantidad: (a as any).cantidad ?? null,
    intervalo: a.intervalo ?? null
  };

  this.mostrarModalCorregirRealizado = true;
}

editarReasignado(a: Acopio) {
  this.acopioSeleccionado = a;

  this.formCorregirReasignado = {
    intervalo: a.intervalo ?? null
  };

  this.mostrarModalCorregirReasignado = true;
}

guardarCorreccionRealizado() {
  if (!this.acopioSeleccionado) return;

  const intervalo = this.formCorregirRealizado.intervalo;
  const intervaloNum = intervalo === null || intervalo === undefined ? null : Number(intervalo);

  const cantidad = this.formCorregirRealizado.cantidad;
  const cantidadNum = cantidad === null || cantidad === undefined ? null : Number(cantidad);

  if (intervaloNum !== null && intervaloNum <= 0) {
    alert('Ingresa un intervalo válido');
    return;
  }
  if (cantidadNum !== null && cantidadNum < 0) {
    alert('Ingresa una cantidad válida');
    return;
  }

  const payload = {
    monto_pagar: this.formCorregirRealizado.monto_pagar ?? null,
    cantidad: cantidadNum,
    intervalo: intervaloNum
  };

  this.acopiosService.corregirRealizado(this.acopioSeleccionado.id, payload).subscribe({
    next: () => {
      // Reflejar cambios en UI (si tu modelo tiene esas props)
      this.acopioSeleccionado!.intervalo =
        intervaloNum ?? this.acopioSeleccionado!.intervalo;

      // Si tu objeto Acopio en front tiene cantidad/monto_pagar, actualiza:
      (this.acopioSeleccionado as any).cantidad =
        cantidadNum ?? (this.acopioSeleccionado as any).cantidad;

      (this.acopioSeleccionado as any).monto_pagar =
        payload.monto_pagar ?? (this.acopioSeleccionado as any).monto_pagar;

      this.mostrarModalCorregirRealizado = false;
      this.aplicarFiltros();
    },
    error: (err) => {
      console.error(err);
      alert('Error al corregir el acopio realizado');
    }
  });
}

guardarCorreccionReasignado() {
  if (!this.acopioSeleccionado) return;

  const intervalo = this.formCorregirReasignado.intervalo;
  const intervaloNum = intervalo === null || intervalo === undefined ? null : Number(intervalo);

  if (intervaloNum !== null && intervaloNum <= 0) {
    alert('Ingresa un intervalo válido');
    return;
  }

  const payload = { intervalo: intervaloNum };

  this.acopiosService.corregirReasignado(this.acopioSeleccionado.id, payload).subscribe({
    next: () => {
      this.acopioSeleccionado!.intervalo =
        intervaloNum ?? this.acopioSeleccionado!.intervalo;

      this.mostrarModalCorregirReasignado = false;
      this.aplicarFiltros();
    },
    error: (err) => {
      console.error(err);
      alert('Error al corregir el acopio reasignado');
    }
  });
}
selectClientePopoverOpts = {
  cssClass: 'cliente-popover-v8'
};

abrirPopoverClientes(ev: any) {
  this.popoverEvent = ev;
  this.mostrarPopoverClientes = true;

  // Inicial: muestra los mismos filtrados que ya tienes (o primeros 120)
  this.clientesFiltradosPopover = (this.clientesFiltrados?.length ? this.clientesFiltrados : this.clientes).slice(0, 150);
}

cerrarPopoverClientes() {
  this.mostrarPopoverClientes = false;
}

/** Usa tu misma lógica de búsqueda (nombre + dirección) pero aplicado a la lista del popover */
onClienteSearchPopover(ev: any) {
  const q = (ev?.target?.value || '').toString().trim().toLowerCase();

  if (!q) {
    this.clientesFiltradosPopover = (this.clientes || []).slice(0, 150);
    return;
  }

  this.clientesFiltradosPopover = (this.clientes || [])
    .filter(c => {
      const nombre = (c.Nombre || '').toString().toLowerCase();
      const dir = (c.Direccion || '').toString().toLowerCase();
      return nombre.includes(q) || dir.includes(q);
    })
    .slice(0, 200);
}

seleccionarClientePopover(c: any) {
  this.clienteSeleccionado = c;
  this.formAgregar.id_cliente = c.id_cliente;
  this.mostrarPopoverClientes = false;
}
esTablet(): boolean {
  return this.platform.width() >= 768;
}

cerrarMapaFlotante() {
  this.mostrarMapaFlotante = false;
  this.mapSafeUrl = null;
}
}
