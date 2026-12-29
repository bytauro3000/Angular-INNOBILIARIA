import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';
import { roleGuard } from './auth/role.guard';
import { portalGuard } from './auth/portal.guard';
import {
  adminDashboardResolver,
  empresaResolver,
  seleccionMenuResolver,
  secretariaDashboardResolver,
  secretariaMenuResolver,
  vendedorDashboardResolver,
} from './resolvers/dashboard.resolver';

/**
 * Rutas con lazy loading (loadComponent).
 *
 * Antes se importaban TODOS los componentes de forma estatica, lo que metia
 * jspdf, tesseract, datatables, charts, etc. en el bundle inicial (main.js
 * ~4.3 MB). Con loadComponent cada pantalla carga su propio chunk solo cuando
 * se navega a ella; el dashboard carga mucho mas rapido.
 */
export const routes: Routes = [
  { path: '', loadComponent: () => import('./components/home/home').then(m => m.HomeComponent) },
  { path: 'login', loadComponent: () => import('./auth/login/login-layout.component').then(m => m.LoginLayoutComponent) },

  // ── Portal del Cliente (solo lectura, ROLE_CLIENTE) ────────────────────────
  { path: 'portal/login', loadComponent: () => import('./components/portal-login/portal-login.component').then(m => m.PortalLoginComponent) },
  {
    path: 'portal',
    loadComponent: () => import('./components/portal-menu/portal-menu.component').then(m => m.PortalMenuComponent),
    canActivate: [portalGuard],
    children: [
      { path: '', loadComponent: () => import('./components/portal-resumen/portal-resumen.component').then(m => m.PortalResumenComponent) },
      { path: 'letras', loadComponent: () => import('./components/portal-letras/portal-letras.component').then(m => m.PortalLetrasComponent) },
      { path: 'datos', loadComponent: () => import('./components/portal-datos/portal-datos.component').then(m => m.PortalDatosComponent) }
    ]
  },

  // ── Seleccion de Menu (Soporte) ──────────────────────────────────────────
  {
    path: 'seleccion-menu',
    loadComponent: () => import('./components/seleccion-menu/seleccion-menu.component').then(m => m.SeleccionMenuComponent),
    canActivate: [authGuard, roleGuard],
    resolve: { menu: seleccionMenuResolver },
    data: { roles: ['ROLE_SOPORTE'] }
  },

  // ── Secretaria ────────────────────────────────────────────────────────────
  {
    path: 'secretaria-menu',
    loadComponent: () => import('./components/menu-secretaria/secretaria-menu.component').then(m => m.SecretariaMenuComponent),
    canActivate: [authGuard, roleGuard],
    resolve: { menu: secretariaMenuResolver },
    data: { roles: ['ROLE_SECRETARIA', 'ROLE_SOPORTE'] },
    children: [
      { path: '', loadComponent: () => import('./components/secretaria-dashboard/secretaria-dashboard').then(m => m.SecretariaDashboard), resolve: { dashboard: secretariaDashboardResolver } },

      // Clientes
      { path: 'clientes', loadComponent: () => import('./components/cliente-listar/cliente-listar.component').then(m => m.ClientesComponent) },
      { path: 'clientes/insertar', loadComponent: () => import('./components/cliente-insertar/cliente-insertar.component').then(m => m.ClienteInsertarComponent) },
      { path: 'clientes/editar/:id', loadComponent: () => import('./components/cliente-editar/cliente-editar.component').then(m => m.ClienteEditarComponent) },
      { path: 'clientes/ver/:id', loadComponent: () => import('./components/cliente-ver/cliente-ver').then(m => m.ClienteVer) },

      // Letras de Cambio
      { path: 'letras/listar/:idContrato', loadComponent: () => import('./components/letracambio-listar/letracambios-listar.component').then(m => m.LetracambioListarComponent) },
      { path: 'letras/insertar/:idContrato', loadComponent: () => import('./components/letracambio-insertar/letracambio-insertar.component').then(m => m.LetracambioInsertarComponent) },

      // Separaciones
      { path: 'separaciones', loadComponent: () => import('./components/separacion-crud/separacion-crud.component').then(m => m.SeparacionComponent) },
      { path: 'separaciones/registrar', loadComponent: () => import('./components/separacion-insert-edit/separacion-insert-edit').then(m => m.SeparacionInsertEdit) },
      { path: 'separaciones/editar/:id', loadComponent: () => import('./components/separacion-insert-edit/separacion-insert-edit').then(m => m.SeparacionInsertEdit) },

      // Contratos
      { path: 'contratos', loadComponent: () => import('./components/contrato-listar/contrato-listar.component').then(m => m.ContratoListarComponent) },
      { path: 'contratos/registrar', loadComponent: () => import('./components/contrato-insertar/contrato-insertar.component').then(m => m.ContratoInsertarComponent) },
      { path: 'contratos/editar/:id', loadComponent: () => import('./components/contrato-editar/contrato-editar.component').then(m => m.ContratoEditarComponent) },
      { path: 'contratos/reporte-mora', loadComponent: () => import('./components/reporte-mora/reporte-mora.component').then(m => m.ReporteMoraComponent) },
      { path: 'letras-vencidas', loadComponent: () => import('./components/letras-vencidas/letras-vencidas.component').then(m => m.LetrasVencidasComponent) },
      { path: 'cuentas-por-cobrar', loadComponent: () => import('./components/cuentas-por-cobrar/cuentas-por-cobrar.component').then(m => m.CuentasPorCobrarComponent) },
      { path: 'reporte-ingresos', loadComponent: () => import('./components/reporteingresos/reporteingresos.component').then(m => m.ReporteIngresosComponent) },
      { path: 'ingreso-detallado', loadComponent: () => import('./components/ingreso-detallado/ingreso-detallado.component').then(m => m.IngresoDetalladoComponent) },
      { path: 'reporte-egresos', loadComponent: () => import('./components/reporteegresos/reporteegresos.component').then(m => m.ReporteEgresosComponent) },
      { path: 'reporte-caja', loadComponent: () => import('./components/reporte-caja/reporte-caja.component').then(m => m.ReporteCajaComponent) },
      { path: 'historial-moras', loadComponent: () => import('./components/historial-moras/historial-moras-picker.component').then(m => m.HistorialMorasPickerComponent) },

      // Pago Letras
      { path: 'pagoletras', loadComponent: () => import('./components/pagoletra-listar/pagoletra-listar.component').then(m => m.PagoletraListarComponent) },
      { path: 'pagoletras/insertar', loadComponent: () => import('./components/pagoletra-insertar/pagoletra-insertar.component').then(m => m.PagoletraInsertarComponent) },

      // Lista de Contratos
      { path: 'contratos/lista-contratos', loadComponent: () => import('./components/lista-contratos/lista-contratos.component').then(m => m.ListaContratosComponent) },

      // Otros
      { path: 'programas', loadComponent: () => import('./components/programa-listar/programa-listar.componente').then(m => m.ProgramaListarComponent) },
      { path: 'vendedores', loadComponent: () => import('./components/vendedor-listar/vendedor-listar.component').then(m => m.VendedorListarComponent) },
      { path: 'vendedores/ventas-por-vendedor', loadComponent: () => import('./components/lotes-vendidos/lotes-vendidos').then(m => m.LotesVendidosComponent), data: { modo: 'secretaria' } },
      { path: 'vendedores/comisiones', loadComponent: () => import('./components/comisiones/comisiones.component').then(m => m.ComisionesComponent) },
      { path: 'vendedores/reporte-comisiones', loadComponent: () => import('./components/reporte-comisiones/reporte-comisiones.component').then(m => m.ReporteComisionesComponent) },
      { path: 'vendedores/reporte-pagos', loadComponent: () => import('./components/reporte-pagos-vendedores/reporte-pagos-vendedores.component').then(m => m.ReportePagosVendedoresComponent) },
      { path: 'lotes', loadComponent: () => import('./components/lote-listar/lote-listar.component').then(m => m.LoteLitarComponent) },
      { path: 'lotes/reporte', loadComponent: () => import('./components/reporte-lote/reporte-lote').then(m => m.ReporteLotesComponent) },
      { path: 'parceleros', loadComponent: () => import('./components/parcelero-listar/parcelero-listar.component').then(m => m.ParceleroListarComponent) },

      // Servicios Básicos
      { path: 'servicios-basicos/inscripciones', loadComponent: () => import('./components/inscripcion-listar/inscripcion-lista-component').then(m => m.InscripcionListarComponent) },
      { path: 'servicios-basicos/inscripciones/pagos', loadComponent: () => import('./components/pago-inscripcion-listar/pago-inscripcion-listar.components').then(m => m.PagoInscripcionListarComponent) },
      { path: 'servicios-basicos', loadComponent: () => import('./components/lectura-plantilla/lectura-plantilla.component').then(m => m.LecturaPlanillaComponent) },
      { path: 'servicios-basicos/listar', loadComponent: () => import('./components/recibos-listar/recibos-listar.component').then(m => m.RecibosListarComponent) },

      // Mensajería
      { path: 'mensajeria', loadComponent: () => import('./components/mensajeria/mensajeria.component').then(m => m.MensajeriaComponent) },

      // Agenda
      { path: 'agenda', loadComponent: () => import('./components/agenda-calendario/agenda-calendario.component').then(m => m.AgendaCalendarioComponent) }
    ]
  },

  // ── Soporte ───────────────────────────────────────────────────────────────
  {
    path: 'soporte-menu',
    loadComponent: () => import('./components/menu-soporte/soporte-menu.component').then(m => m.SoporteMenuComponent),
    canActivate: [authGuard, roleGuard],
    resolve: { menu: empresaResolver },
    data: { roles: ['ROLE_SOPORTE'] },
    children: [
      { path: '', loadComponent: () => import('./components/gestion-empresa/gestion-empresa.component').then(m => m.GestionEmpresaComponent) }
    ]
  },

  // ── Administrador ─────────────────────────────────────────────────────────
  {
    path: 'admin-menu',
    loadComponent: () => import('./components/menu-admin/admin-menu.component').then(m => m.AdminMenuComponent),
    canActivate: [authGuard, roleGuard],
    resolve: { menu: empresaResolver },
    data: { roles: ['ROLE_ADMINISTRADOR'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./components/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent), resolve: { dashboard: adminDashboardResolver } },
      { path: 'gestion-usuarios', loadComponent: () => import('./components/admin-gestion-usuarios/admin-gestion-usuarios.component').then(m => m.AdminGestionUsuariosComponent) },
      { path: 'sesiones', loadComponent: () => import('./components/admin-sesiones/admin-sesiones.component').then(m => m.AdminSesionesComponent) },
      { path: 'anulaciones/letras', loadComponent: () => import('./components/admin-anulaciones-letras/admin-anulaciones-letras.component').then(m => m.AdminAnulacionesLetrasComponent) },
      { path: 'anulaciones/moras', loadComponent: () => import('./components/admin-anulaciones-moras/admin-anulaciones-moras.component').then(m => m.AdminAnulacionesMorasComponent) },
      { path: 'anulaciones/iniciales', loadComponent: () => import('./components/admin-anulaciones-iniciales/admin-anulaciones-iniciales.component').then(m => m.AdminAnulacionesInicialesComponent) },
      { path: 'anulaciones/inscripciones', loadComponent: () => import('./components/admin-anulaciones-inscripciones/admin-anulaciones-inscripciones.component').then(m => m.AdminAnulacionesInscripcionesComponent) },
      { path: 'mensajeria', loadComponent: () => import('./components/mensajeria/mensajeria.component').then(m => m.MensajeriaComponent) }
    ]
  },

  // ── Vendedor ──────────────────────────────────────────────────────────────
  {
    path: 'vendedor-menu',
    loadComponent: () => import('./components/menu-vendedor/vendedor-menu.component').then(m => m.VendedorMenuComponent),
    canActivate: [authGuard, roleGuard],
    resolve: { menu: empresaResolver },
    data: { roles: ['ROLE_VENDEDOR'] },
    children: [
      { path: '', loadComponent: () => import('./components/vendedor-panel-lotes/vendedor-panel-lotes.component').then(m => m.VendedorPanelLotesComponent), resolve: { dashboard: vendedorDashboardResolver } },
      { path: 'mensajeria', loadComponent: () => import('./components/mensajeria/mensajeria.component').then(m => m.MensajeriaComponent) },
      { path: 'separaciones', loadComponent: () => import('./components/separacion-crud/separacion-crud.component').then(m => m.SeparacionComponent), data: { modo: 'mias' } },
      { path: 'separaciones/registrar', loadComponent: () => import('./components/separacion-insert-edit/separacion-insert-edit').then(m => m.SeparacionInsertEdit) },
      { path: 'separaciones/editar/:id', loadComponent: () => import('./components/separacion-insert-edit/separacion-insert-edit').then(m => m.SeparacionInsertEdit) },
      { path: 'mis-ventas', loadComponent: () => import('./components/lotes-vendidos/lotes-vendidos').then(m => m.LotesVendidosComponent), data: { modo: 'vendedor' } }
    ]
  }
];
