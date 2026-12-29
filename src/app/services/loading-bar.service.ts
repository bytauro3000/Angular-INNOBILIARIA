import { Injectable, signal } from '@angular/core';

/**
 * Barra fina de carga global, similar a la que muestra Inertia/NProgress:
 * aparece al iniciar sesión, al navegar entre rutas y mientras hay
 * peticiones HTTP en curso.
 */
@Injectable({ providedIn: 'root' })
export class LoadingBarService {
  private readonly _visible = signal(false);
  private readonly _progress = signal(0);

  readonly visible = this._visible.asReadonly();
  readonly progress = this._progress.asReadonly();

  private requests = 0;
  private navigating = false;
  private showTimer: ReturnType<typeof setTimeout> | null = null;
  private trickleTimer: ReturnType<typeof setTimeout> | null = null;
  private finishTimer: ReturnType<typeof setTimeout> | null = null;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;

  requestStart(): void {
    this.requests++;
    this.activar();
  }

  requestEnd(): void {
    this.requests = Math.max(0, this.requests - 1);
    this.comprobarFin();
  }

  navigationStart(): void {
    this.navigating = true;
    this.activar();
  }

  navigationEnd(): void {
    this.navigating = false;
    this.comprobarFin();
  }

  /**
   * Lleva la barra al 100% y la oculta antes de activar la nueva ruta.
   * Devuelve los ms que el resolver debe esperar para que se vea completa.
   */
  completarAntesDeNavegar(): number {
    if (this.showTimer) {
      clearTimeout(this.showTimer);
      this.showTimer = null;
    }
    if (this.trickleTimer) {
      clearTimeout(this.trickleTimer);
      this.trickleTimer = null;
    }
    if (this.finishTimer) {
      clearTimeout(this.finishTimer);
      this.finishTimer = null;
    }
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }

    if (!this._visible()) return 0;

    this._progress.set(100);
    this.hideTimer = setTimeout(() => {
      this._visible.set(false);
      this._progress.set(0);
      this.hideTimer = null;
    }, 200);

    return 220;
  }

  private activar(): void {
    if (this.finishTimer) {
      clearTimeout(this.finishTimer);
      this.finishTimer = null;
    }
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }

    if (this._visible()) {
      if (this._progress() >= 100) {
        return;
      }
      if (!this.trickleTimer) {
        this.iniciarAvance();
      }
      return;
    }

    if (this.showTimer) return;

    this.showTimer = setTimeout(() => {
      this.showTimer = null;
      if (!this.hayPendientes()) return;

      this._progress.set(10);
      this._visible.set(true);
      this.iniciarAvance();
    }, 100);
  }

  private iniciarAvance(): void {
    if (this.trickleTimer) clearTimeout(this.trickleTimer);

    const avanzar = () => {
      this.trickleTimer = null;
      if (!this._visible() || !this.hayPendientes()) return;

      const actual = this._progress();
      if (actual < 90) {
        const incremento = Math.max(0.6, (90 - actual) * 0.08);
        this._progress.set(Math.min(90, actual + incremento));
        this.trickleTimer = setTimeout(avanzar, 220);
      }
    };

    this.trickleTimer = setTimeout(avanzar, 180);
  }

  private comprobarFin(): void {
    if (this.hayPendientes()) return;

    if (this.showTimer) {
      clearTimeout(this.showTimer);
      this.showTimer = null;
    }

    if (!this._visible()) {
      if (this.trickleTimer) {
        clearTimeout(this.trickleTimer);
        this.trickleTimer = null;
      }
      return;
    }

    if (this.hideTimer || this.finishTimer) return;

    // Pequeña espera para que peticiones disparadas justo al activar una
    // ruta se integren a la misma barra y no aparezca una segunda barra.
    this.finishTimer = setTimeout(() => {
      this.finishTimer = null;
      if (this.hayPendientes()) return;

      if (this.trickleTimer) {
        clearTimeout(this.trickleTimer);
        this.trickleTimer = null;
      }

      this._progress.set(100);
      this.hideTimer = setTimeout(() => {
        this._visible.set(false);
        this._progress.set(0);
        this.hideTimer = null;
      }, 220);
    }, 120);
  }

  private hayPendientes(): boolean {
    return this.requests > 0 || this.navigating;
  }
}
