import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, shareReplay, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

export interface TipoCambioResponse {
  oficial:  number;
  empresa:  number;
  compra:   number;
  venta:    number;
  respaldo: number;
}

@Injectable({ providedIn: 'root' })
export class TipoCambioService {

  private apiUrl      = `${environment.apiUrl}/api/public/tipo-cambio`;
  private respaldoUrl = `${environment.apiUrl}/api/tipo-cambio/respaldo`;
  private readonly TTL_MS = 60_000;
  private cache?: { expiresAt: number; value$: Observable<TipoCambioResponse> };

  constructor(private http: HttpClient) {}

  obtenerTipoCambio(force = false): Observable<TipoCambioResponse> {
    if (!force && this.cache && this.cache.expiresAt > Date.now()) {
      return this.cache.value$;
    }

    const value$ = this.http.get<TipoCambioResponse>(this.apiUrl).pipe(
      catchError((error) => {
        this.cache = undefined;
        return throwError(() => error);
      }),
      shareReplay({ bufferSize: 1, refCount: false })
    );

    this.cache = { expiresAt: Date.now() + this.TTL_MS, value$ };
    return value$;
  }

  actualizarRespaldo(valor: number): Observable<any> {
    return this.http.put(this.respaldoUrl, { valor });
  }
}
