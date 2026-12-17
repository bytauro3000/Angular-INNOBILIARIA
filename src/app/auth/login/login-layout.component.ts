import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LoginComponent } from './login.component';
import { EmpresaService } from '../../services/empresa.service';
import { EmpresaPublic } from '../../models/empresa.model';
import { brandFallback, getBrand } from '../../utils/brand';

@Component({
  selector: 'app-login-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, LoginComponent],
  templateUrl: './login-layout.component.html',
  styleUrls: ['./login-layout.component.scss']
})
export class LoginLayoutComponent implements OnInit {

  readonly anioActual = new Date().getFullYear();
  empresaData: EmpresaPublic | null = null;
  private readonly brand = getBrand();
  isMerruic = this.brand === 'merruic';
  isVma = this.brand === 'vma';

  constructor(private empresaService: EmpresaService) {}

  ngOnInit(): void {
    this.empresaService.obtenerEmpresa().subscribe(e => this.empresaData = e);
  }

  get telefonoLimpio(): string {
    const fallback = this.brand === 'ivan' ? '51987891788' : '';
    return this.empresaData?.whatsapp?.replace(/[^\d]/g, '') || fallback;
  }

  get whatsappUrl(): string {
    const num = this.telefonoLimpio;
    return `https://wa.me/${num}?text=${encodeURIComponent('Hola, necesito ayuda con el acceso al sistema.')}`;
  }

  get nombreMarca(): string {
    return this.empresaData?.nombreComercial || brandFallback(this.brand).nombre;
  }

  get rucMarca(): string {
    return this.empresaData?.ruc || brandFallback(this.brand).ruc;
  }

  get logoBranding(): string {
    const fallback = brandFallback(this.brand).large;
    return this.empresaData?.logoSmallUrl || this.empresaData?.logoUrl || fallback;
  }

  get logoMobile(): string {
    const fallback = brandFallback(this.brand).small;
    return this.empresaData?.logoSmallUrl || this.empresaData?.logoUrl || fallback;
  }
}
