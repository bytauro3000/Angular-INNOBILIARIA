import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { EmpresaService } from '../../services/empresa.service';
import { EmpresaPublic } from '../../models/empresa.model';
import { TokenService } from '../../auth/token.service';
import { ThemeService } from '../../services/theme.service';
import { brandFallback, getBrand } from '../../utils/brand';

declare const google: any;

/**
 * Layout del PORTAL DEL CLIENTE: header de marca + navegación de solo lectura
 * + router-outlet para resumen / letras / datos.
 */
@Component({
  selector: 'app-portal-menu',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './portal-menu.html',
  styleUrls: ['./portal-menu.scss']
})
export class PortalMenuComponent implements OnInit {

  empresaData: EmpresaPublic | null = null;
  private readonly brand = getBrand();
  isMerruic = this.brand === 'merruic';
  isVma = this.brand === 'vma';
  nombreCliente = '';
  menuAbierto = false;

  constructor(
    private empresaService: EmpresaService,
    private tokenService: TokenService,
    private themeService: ThemeService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.empresaService.obtenerEmpresa().subscribe({
      next: (e) => this.empresaData = e,
      error: () => {}
    });
    this.leerNombreDelToken();
  }

  private leerNombreDelToken(): void {
    const token = this.tokenService.getToken();
    if (!token) return;
    try {
      const decoded: { nombre?: string; apellidos?: string } = jwtDecode(token);
      this.nombreCliente = [decoded.nombre, decoded.apellidos].filter(Boolean).join(' ').trim();
    } catch {
      this.nombreCliente = '';
    }
  }

  toggleTema(): void {
    this.themeService.toggle();
  }

  cerrarSesion(): void {
    this.tokenService.removeToken();
    // Para poder elegir OTRA cuenta de Google la próxima vez (no auto-ingresar)
    try {
      if (typeof google !== 'undefined' && (google as any)?.accounts?.id?.disableAutoSelect) {
        (google as any).accounts.id.disableAutoSelect();
      }
    } catch {
      // GIS no disponible; sin efecto
    }
    this.router.navigate(['/portal/login']);
  }

  get nombreEmpresa(): string {
    return this.empresaData?.nombreComercial || brandFallback(this.brand).nombre;
  }

  get logoBranding(): string {
    return this.empresaData?.logoSmallUrl || this.empresaData?.logoUrl || brandFallback(this.brand).small;
  }
}
