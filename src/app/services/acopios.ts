import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';


@Injectable({ providedIn: 'root' })
export class AcopiosService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getAcopios(date?: string, search?: string, id_chofer?: string): Observable<any[]> {
    let params = new HttpParams();

    if (date) params = params.set('date', date);
    if (search) params = params.set('search', search);
    if (id_chofer) params = params.set('id_chofer', id_chofer);

    return this.http.get<any[]>(`${this.apiUrl}/acopios`, { params });
  }

  getClientes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/clientes`);
  }

  crearAcopioEmergencia(payload: { id_cliente: number; fecha: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/acopios/emergencia`, payload);
  }

  completarAcopio(payload: any) {
    return this.http.post(`${this.apiUrl}/acopios/completar`, payload);
  }

  anularAcopio(payload: any) {
    return this.http.post(`${this.apiUrl}/acopios/anular`, payload);
  }

  eliminarAcopio(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/acopios/${id}`);
  }

  editarChoferCamionAcopio(id: number, payload: { id_chofer: number; id_camion: number; hora_de_recogida: string }): Observable<any> {
    return this.http.put(`${this.apiUrl}/acopios/chofer-camion/${id}`, payload);
  }

  getChoferes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/choferes`);
  }

  getCamiones(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/camiones`);
  }

 iniciarDiaAuto(payload: { fecha: string }) {
  return this.http.post(`${this.apiUrl}/acopios/iniciar-auto`, payload);
}

corregirRealizado(id_acopio: number, payload: { monto_pagar?: string | null; cantidad?: number | null; intervalo?: number | null }) {
  return this.http.put(`${this.apiUrl}/acopios/${id_acopio}/corregir-realizado`, payload);
}

corregirReasignado(id_acopio: number, payload: { intervalo?: number | null }) {
  return this.http.put(`${this.apiUrl}/acopios/${id_acopio}/corregir-reasignado`, payload);
}

}
