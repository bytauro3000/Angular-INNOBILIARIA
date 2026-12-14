import { Component, OnInit, OnDestroy, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import Swal from 'sweetalert2';

import { SeparacionResumen } from '../../dto/separacionresumen.dto';
import { SeparacionService } from '../../services/separacion.service';
import { WebSocketService } from '../../services/websocket.service';
import { obtenerFechaPeru } from '../../utils/fecha-peru';

interface AvisoSeparacion {
  separacion: SeparacionResumen;
  manzana: string;
  numeroLote: string;
  nombrePrograma: string;
  programaAbreviado: string;
  diasRestantes: number;
  vencida: boolean;
}

@Component({
  selector: 'app-separacion',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    CurrencyPipe,
    DatePipe
  ],
  templateUrl: './separacion-crud.html',
  styleUrl: './separacion-crud.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SeparacionComponent implements OnInit, OnDestroy {
  separaciones: SeparacionResumen[] = [];
  paginasSeparaciones: SeparacionResumen[] = [];
  avisosPorVencer: AvisoSeparacion[] = [];

  pageSize = 6;
  currentPage = 1;
  totalPages = 0;
  filtroTexto = '';

  // 'todas' → secretaría (resumen general). 'mias' → vendedor logueado (solo sus separaciones).
  modo: 'todas' | 'mias' = 'todas';

  private destroy$ = new Subject<void>();

  constructor(
    private separacionService: SeparacionService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private wsService: WebSocketService
  ) {}

  ngOnInit(): void {
    this.modo = (this.route.snapshot.data['modo'] === 'mias') ? 'mias' : 'todas';
    this.cargarDatos();

    // Tiempo real: recargar separaciones cuando otro usuario modifica datos
    this.wsService.actualizaciones$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.cargarDatos());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  cargarDatos(): void {
    const obs = (this.modo === 'mias')
      ? this.separacionService.obtenerSeparacionesMias()
      : this.separacionService.obtenerSeparacionResumen();

    obs.subscribe({
      next: (data) => {
        this.separaciones = data;
        this.construirAvisosPorVencer();
        this.aplicarFiltro();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar separaciones:', error);
        this.avisosPorVencer = [];
        this.cdr.detectChanges();
      }
    });
  }

  get datosFiltrados(): SeparacionResumen[] {
    if (!this.filtroTexto.trim()) return this.separaciones;
    const term = this.filtroTexto.toLowerCase();
    return this.separaciones.filter(s =>
      s.clientes.some(c => c.nombreCompleto?.toLowerCase().includes(term)) ||
      s.clientes.some(c => c.numDoc?.includes(term)) ||
      s.nomVendedor?.toLowerCase().includes(term)
    );
  }

  aplicarFiltro(): void {
    this.currentPage = 1;
    this.actualizarPaginacion();
  }

  filtrar(): void {
    this.aplicarFiltro();
  }

  actualizarPaginacion(): void {
    const data = this.datosFiltrados;
    this.totalPages = Math.ceil(data.length / this.pageSize);
    const start = (this.currentPage - 1) * this.pageSize;
    this.paginasSeparaciones = data.slice(start, start + this.pageSize);
    this.cdr.detectChanges();
  }

  get paginas(): (number | string)[] {
    const pages: (number | string)[] = [];
    const total = this.totalPages;
    if (total <= 7) {
      for (let i = 1; i <= total; i++) pages.push(i);
    } else {
      pages.push(1);
      if (this.currentPage > 3) pages.push('...');
      const start = Math.max(2, this.currentPage - 1);
      const end = Math.min(total - 1, this.currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (this.currentPage < total - 2) pages.push('...');
      pages.push(total);
    }
    return pages;
  }

  irPagina(n: number | string): void {
    if (typeof n === 'number') {
      this.currentPage = n;
      this.actualizarPaginacion();
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.actualizarPaginacion();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.actualizarPaginacion();
    }
  }

  mostrarCrear(): void {
    this.router.navigate([this.basePath + '/registrar']);
  }

  mostrarEditar(item: SeparacionResumen): void {
    this.router.navigate([this.basePath + '/editar', item.idSeparacion]);
  }

  private get basePath(): string {
    return this.modo === 'mias' ? '/vendedor-menu/separaciones' : '/secretaria-menu/separaciones';
  }

  private construirAvisosPorVencer(): void {
    const hoy = this.fechaPeruDate();
    const avisos: AvisoSeparacion[] = [];

    for (const s of this.separaciones) {
      if (s.estadoSeparacion !== 'EN_PROCESO') continue;

      const dias = this.diasHasta(s.fechaLimite, hoy);
      if (dias === null || dias > 7) continue;

      for (const lote of s.lotes || []) {
        avisos.push({
          separacion: s,
          manzana: lote.manzana || '',
          numeroLote: lote.numeroLote || '',
          nombrePrograma: lote.nombrePrograma || '',
          programaAbreviado: this.abreviarPrograma(lote.nombrePrograma || ''),
          diasRestantes: dias,
          vencida: dias < 0,
        });
      }
    }

    avisos.sort((a, b) => {
      if (a.diasRestantes !== b.diasRestantes) return a.diasRestantes - b.diasRestantes;
      const programa = a.programaAbreviado.localeCompare(
        b.programaAbreviado, undefined, { numeric: true });
      if (programa !== 0) return programa;
      return a.manzana.localeCompare(b.manzana, undefined, { numeric: true })
        || a.numeroLote.localeCompare(b.numeroLote, undefined, { numeric: true });
    });

    this.avisosPorVencer = avisos;
  }

  private fechaPeruDate(): Date {
    const iso = obtenerFechaPeru();
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  private diasHasta(fechaLimite: string, hoy: Date): number | null {
    if (!fechaLimite) return null;
    const [y, m, d] = String(fechaLimite).split('-').map(Number);
    if (!y || !m || !d) return null;
    const limite = new Date(y, m - 1, d);
    return Math.round((limite.getTime() - hoy.getTime()) / 86_400_000);
  }

  abreviarPrograma(nombre: string): string {
    if (!nombre) return '';
    let n = nombre.trim().toUpperCase();
    n = n.replace(/\bPROGRAMA\s+DE\s+VIVIENDA\b/g, '');
    n = n.replace(/\bPROGRAMA\s+DE\s+VIV\.?\b/g, '');
    n = n.replace(/\bASOCIACION\s+DE\s+VIVIENDA\b/g, '');
    n = n.replace(/\bASOC\.?\s+DE\s+VIV\.?\b/g, '');
    n = n.replace(/\bPROGRAMA\b/g, '');
    n = n.replace(/\bDE\s+VIVIENDA\b/g, '');
    n = n.replace(/\bDE\s+VIV\.?\b/g, '');
    n = n.replace(/^(P\.V\.|A\.V\.)\s*/i, '');
    n = n.replace(/^(DE|DEL)\s+/i, '');
    n = n.replace(/\s+/g, ' ').trim();
    return n;
  }

  textoDias(dias: number): string {
    if (dias < 0) {
      const n = Math.abs(dias);
      return `Vencida hace ${n} día${n === 1 ? '' : 's'}`;
    }
    if (dias === 0) return 'Vence hoy';
    return `Vence en ${dias} día${dias === 1 ? '' : 's'}`;
  }

  irATarjeta(idSeparacion: number): void {
    this.router.navigate([this.basePath + '/editar', idSeparacion]);
  }

  trackByAviso(_index: number, aviso: AvisoSeparacion): string {
    return `${aviso.separacion.idSeparacion}-${aviso.manzana}-${aviso.numeroLote}`;
  }

  eliminar(item: SeparacionResumen): void {
    const loteInfo = item.lotes.map(l => `Mz ${l.manzana} Lt ${l.numeroLote}`).join(', ');
    Swal.fire({
      title: '¿Estás seguro?',
      text: `Se eliminará la separación de: ${loteInfo}`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.separacionService.eliminarSeparacion(item.idSeparacion).subscribe({
          next: () => {
            Swal.fire('¡Eliminado!', 'Registro borrado con éxito.', 'success');
            this.cargarDatos();
          },
          error: () => {
            Swal.fire('Error', 'No se pudo eliminar el registro.', 'error');
          }
        });
      }
    });
  }
}
