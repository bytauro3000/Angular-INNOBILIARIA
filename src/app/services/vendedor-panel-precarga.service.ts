import { Injectable } from '@angular/core';
import { Programa } from '../models/programa.model';
import { Lote } from '../models/lote.model';

export interface VendedorPanelPrecarga {
  programas: Programa[];
  programaSeleccionado: number | null;
  programaNombre: string;
  lotes: Lote[];
}

/**
 * Puente temporal entre el resolver de la ruta y el panel del vendedor:
 * el resolver descarga los datos y el componente los consume sin volver
 * a pedirlos al backend.
 */
@Injectable({ providedIn: 'root' })
export class VendedorPanelPrecargaService {
  private precarga: VendedorPanelPrecarga | null = null;

  establecer(precarga: VendedorPanelPrecarga): void {
    this.precarga = precarga;
  }

  consumir(): VendedorPanelPrecarga | null {
    const precarga = this.precarga;
    this.precarga = null;
    return precarga;
  }
}
