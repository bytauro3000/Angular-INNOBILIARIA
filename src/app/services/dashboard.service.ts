import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, shareReplay, throwError } from 'rxjs';
import { DashboardData } from '../models/dashboard.model';
import { IngresoDiarioDTO } from '../dto/ingresodiario.dto';
import { IngresoMensualDTO } from '../dto/ingresomensual.dto';
import { environment } from '../../environments/environment';

interface CacheEntry<T> {
  expiresAt: number;
  value$: Observable<T>;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private readonly apiUrl = `${environment.apiUrl}/api/dashboard`;

  /** TTL corto para datos que cambian con pagos/contratos. */
  private readonly TTL_CORTO_MS = 30_000;
  private readonly TTL_MENSUAL_MS = 60_000;

  private totalesCache?: CacheEntry<DashboardData>;
  private ingresosDiariosCache = new Map<string, CacheEntry<IngresoDiarioDTO>>();
  private ingresosMensualesCache?: CacheEntry<IngresoMensualDTO[]>;

  constructor(private http: HttpClient) {}

  getTotales(force = false): Observable<DashboardData> {
    if (!force && this.totalesCache && this.totalesCache.expiresAt > Date.now()) {
      return this.totalesCache.value$;
    }

    const value$ = this.http.get<DashboardData>(`${this.apiUrl}/totales`).pipe(
      catchError((err) => {
        this.totalesCache = undefined;
        return throwError(() => err);
      }),
      shareReplay({ bufferSize: 1, refCount: false })
    );

    this.totalesCache = { expiresAt: Date.now() + this.TTL_CORTO_MS, value$ };
    return value$;
  }

  getIngresosDiarios(fecha?: string, force = false): Observable<IngresoDiarioDTO> {
    const key = fecha || 'hoy';
    const cached = this.ingresosDiariosCache.get(key);

    if (!force && cached && cached.expiresAt > Date.now()) {
      return cached.value$;
    }

    const params = fecha ? `?fecha=${fecha}` : '';
    const value$ = this.http.get<IngresoDiarioDTO>(`${this.apiUrl}/ingresos-diarios${params}`).pipe(
      catchError((err) => {
        this.ingresosDiariosCache.delete(key);
        return throwError(() => err);
      }),
      shareReplay({ bufferSize: 1, refCount: false })
    );

    this.ingresosDiariosCache.set(key, { expiresAt: Date.now() + this.TTL_CORTO_MS, value$ });
    return value$;
  }

  getIngresosPorMes(force = false): Observable<IngresoMensualDTO[]> {
    if (!force && this.ingresosMensualesCache && this.ingresosMensualesCache.expiresAt > Date.now()) {
      return this.ingresosMensualesCache.value$;
    }

    const value$ = this.http.get<IngresoMensualDTO[]>(`${this.apiUrl}/ingresos-por-mes`).pipe(
      catchError((err) => {
        this.ingresosMensualesCache = undefined;
        return throwError(() => err);
      }),
      shareReplay({ bufferSize: 1, refCount: false })
    );

    this.ingresosMensualesCache = { expiresAt: Date.now() + this.TTL_MENSUAL_MS, value$ };
    return value$;
  }

  /** Invalida la caché local (útil tras registrar un pago o al cerrar sesión). */
  clearCache(): void {
    this.totalesCache = undefined;
    this.ingresosDiariosCache.clear();
    this.ingresosMensualesCache = undefined;
  }
}
