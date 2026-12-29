import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Observable, forkJoin, from, of, timer } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { DashboardService } from '../services/dashboard.service';
import { DistritoService } from '../services/distrito.service';
import { EmpresaService } from '../services/empresa.service';
import { LoadingBarService } from '../services/loading-bar.service';
import { LoteService } from '../services/lote.service';
import { ProgramaService } from '../services/programa.service';
import { TipoCambioService } from '../services/tipo-cambio.service';
import { VendedorPanelPrecargaService } from '../services/vendedor-panel-precarga.service';
import { obtenerFechaPeru } from '../utils/fecha-peru';

/** Espera a que la barra llegue al 100% y desaparezca antes de activar la ruta. */
function finalizarCarga(loadingBar: LoadingBarService): Observable<boolean> {
  const espera = loadingBar.completarAntesDeNavegar();
  return espera > 0 ? timer(espera).pipe(map(() => true)) : of(true);
}

/** Precarga los datos de la empresa para que el menú aparezca completo. */
export const empresaResolver: ResolveFn<boolean> = () =>
  inject(EmpresaService).obtenerEmpresa().pipe(
    catchError(() => of(null)),
    map(() => true)
  );

/** Selección de menú (soporte): empresa + componente listo. */
export const seleccionMenuResolver: ResolveFn<boolean> = () => {
  const empresaService = inject(EmpresaService);
  const loadingBar = inject(LoadingBarService);

  return forkJoin([
    from(import('../components/seleccion-menu/seleccion-menu.component')),
    empresaService.obtenerEmpresa().pipe(catchError(() => of(null))),
  ]).pipe(switchMap(() => finalizarCarga(loadingBar)));
};

/** Menú de secretaria: empresa + distritos. */
export const secretariaMenuResolver: ResolveFn<boolean> = () => {
  const empresaService = inject(EmpresaService);
  const distritoService = inject(DistritoService);

  return forkJoin([
    empresaService.obtenerEmpresa().pipe(catchError(() => of(null))),
    distritoService.listarDistritos().pipe(catchError(() => of([]))),
  ]).pipe(map(() => true));
};

/** Dashboard de secretaria: totales, ingresos y tipo de cambio. */
export const secretariaDashboardResolver: ResolveFn<boolean> = () => {
  const dashboardService = inject(DashboardService);
  const tipoCambioService = inject(TipoCambioService);
  const loadingBar = inject(LoadingBarService);

  return forkJoin([
    from(import('../components/menu-secretaria/secretaria-menu.component')),
    from(import('../components/secretaria-dashboard/secretaria-dashboard')),
    dashboardService.getTotales().pipe(catchError(() => of(null))),
    dashboardService.getIngresosDiarios().pipe(catchError(() => of(null))),
    dashboardService.getIngresosPorMes().pipe(catchError(() => of(null))),
    tipoCambioService.obtenerTipoCambio().pipe(catchError(() => of(null))),
  ]).pipe(switchMap(() => finalizarCarga(loadingBar)));
};

/** Dashboard de administrador: totales e ingresos del día. */
export const adminDashboardResolver: ResolveFn<boolean> = () => {
  const dashboardService = inject(DashboardService);
  const loadingBar = inject(LoadingBarService);
  const fecha = obtenerFechaPeru();

  return forkJoin([
    from(import('../components/menu-admin/admin-menu.component')),
    from(import('../components/admin-dashboard/admin-dashboard.component')),
    dashboardService.getTotales().pipe(catchError(() => of(null))),
    dashboardService.getIngresosDiarios(fecha).pipe(catchError(() => of(null))),
  ]).pipe(switchMap(() => finalizarCarga(loadingBar)));
};

/** Panel del vendedor: programas + lotes del programa por defecto. */
export const vendedorDashboardResolver: ResolveFn<boolean> = () => {
  const empresaService = inject(EmpresaService);
  const programaService = inject(ProgramaService);
  const loteService = inject(LoteService);
  const precargaService = inject(VendedorPanelPrecargaService);
  const loadingBar = inject(LoadingBarService);

  return forkJoin([
    from(import('../components/menu-vendedor/vendedor-menu.component')),
    from(import('../components/vendedor-panel-lotes/vendedor-panel-lotes.component')),
    empresaService.obtenerEmpresa().pipe(catchError(() => of(null))),
    programaService.listarProgramas().pipe(catchError(() => of(null))),
  ]).pipe(
    switchMap(([, , , programas]) => {
      if (!programas) return of(true);

      if (programas.length === 0) {
        precargaService.establecer({
          programas: [],
          programaSeleccionado: null,
          programaNombre: '',
          lotes: [],
        });
        return of(true);
      }

      const programa = programas.find(p => p.idPrograma != null && +p.idPrograma === 4) ?? programas[0];
      const idPrograma = programa.idPrograma!;

      return loteService.listarLotesEntidadPorPrograma(idPrograma).pipe(
        catchError(() => of(null)),
        map((lotes) => {
          if (lotes) {
            precargaService.establecer({
              programas,
              programaSeleccionado: idPrograma,
              programaNombre: programa.nombrePrograma,
              lotes,
            });
          }
          return true;
        })
      );
    }),
    switchMap(() => finalizarCarga(loadingBar))
  );
};
