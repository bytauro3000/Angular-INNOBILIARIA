import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ChatWidgetComponent } from '../chat-widget/chat-widget.component';
import { EmpresaService } from '../../services/empresa.service';
import { EmpresaPublic } from '../../models/empresa.model';
import { brandFallback } from '../../utils/brand';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface Beneficio {
  icono: string;
  titulo: string;
  descripcion: string;
}

@Component({
  selector: 'app-landing-vma',
  standalone: true,
  imports: [CommonModule, RouterLink, ChatWidgetComponent],
  templateUrl: './landing-vma.html',
  styleUrls: ['./landing-vma.scss'],
})
export class LandingVmaComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly anioActual = new Date().getFullYear();
  readonly fallback = brandFallback('vma');

  empresaData: EmpresaPublic | null = null;
  nombreComercial = this.fallback.nombre;
  logoHeader = this.fallback.small;
  logoFooter = this.fallback.small;
  ruc = this.fallback.ruc;
  telefono = '';
  telefonoFijo = '';
  telefonoLimpio = '';
  whatsappUrl = '';
  correo = '';
  direccion = 'Los Olivos, Lima - Perú';
  mapaUrl: SafeResourceUrl;

  menuAbierto = signal(false);
  scrolled = signal(false);

  readonly beneficios: Beneficio[] = [
    {
      icono: 'fa-file-contract',
      titulo: 'Título de propiedad',
      descripcion:
        'Lotes con documentación saneada e inscrita en Registros Públicos para respaldar tu inversión.',
    },
    {
      icono: 'fa-hand-holding-usd',
      titulo: 'Financiamiento directo',
      descripcion:
        'Pago al contado o financiamiento directo con cuotas claras y sin intermediarios.',
    },
    {
      icono: 'fa-road',
      titulo: 'Servicios básicos',
      descripcion:
        'Proyecto con acceso a servicios básicos y vías de comunicación para tu comodidad.',
    },
    {
      icono: 'fa-shield-alt',
      titulo: 'Respaldo y seriedad',
      descripcion:
        'Acompañamiento legal y comercial durante todo el proceso de compra.',
    },
    {
      icono: 'fa-map-marker-alt',
      titulo: 'Ubicación estratégica',
      descripcion:
        'En Los Olivos, una zona consolidada y con alta demanda en Lima Norte.',
    },
    {
      icono: 'fa-chart-line',
      titulo: 'Plusvalía',
      descripcion:
        'Un terreno bien ubicado que crece en valor con el desarrollo de la zona.',
    },
  ];

  private scrollTriggers: ScrollTrigger[] = [];

  constructor(
    private empresaService: EmpresaService,
    private sanitizer: DomSanitizer,
    private host: ElementRef<HTMLElement>
  ) {
    this.mapaUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      'https://www.google.com/maps?q=Los+Olivos+Lima&output=embed'
    );
  }

  ngOnInit(): void {
    this.empresaService.obtenerEmpresa().subscribe({
      next: (e) => {
        this.empresaData = e;
        if (!e) return;
        this.nombreComercial = e.nombreComercial || this.nombreComercial;
        this.logoHeader = e.logoSmallUrl || e.logoUrl || this.logoHeader;
        this.logoFooter = e.logoUrl || e.logoSmallUrl || this.logoFooter;
        this.ruc = e.ruc || this.ruc;
        this.telefono = e.celular || e.telefono || '';
        this.telefonoFijo = e.telefono || '';
        this.correo = e.email || '';
        this.direccion = e.direccion || this.direccion;
        this.telefonoLimpio = (e.whatsapp || e.celular || '').replace(/[^\d]/g, '');
        if (this.telefonoLimpio) {
          this.whatsappUrl = `https://wa.me/${this.telefonoLimpio}?text=${encodeURIComponent(
            'Hola, quiero información sobre el Programa de Vivienda Los Aries.'
          )}`;
        }
        if (e.direccion) {
          this.mapaUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
            `https://www.google.com/maps?q=${encodeURIComponent(e.direccion)}&output=embed`
          );
        }
      },
      error: () => {},
    });
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.scrolled.set(window.scrollY > 40);
  }

  toggleMenu(): void {
    this.menuAbierto.update((v) => !v);
  }

  scrollA(id: string, event: Event): void {
    event.preventDefault();
    this.menuAbierto.set(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    requestAnimationFrame(() => {
      const root = this.host.nativeElement;
      const heroImg = root.querySelector<HTMLElement>('.hero-bg img');
      if (heroImg) {
        const st = gsap.fromTo(
          heroImg,
          { scale: 1.08, yPercent: 0 },
          {
            scale: 1.24,
            yPercent: 10,
            ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
          }
        ).scrollTrigger;
        if (st) this.scrollTriggers.push(st);
      }

      gsap.from('.hero-content > *', {
        opacity: 0,
        y: 28,
        stagger: 0.11,
        duration: 0.85,
        ease: 'power3.out',
        delay: 0.15,
      });

      root.querySelectorAll<HTMLElement>('.reveal').forEach((el) => {
        const st = gsap.from(el, {
          opacity: 0,
          y: 36,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 86%' },
        }).scrollTrigger;
        if (st) this.scrollTriggers.push(st);
      });

      root.querySelectorAll<HTMLElement>('.reveal-stagger > *').forEach((el, i) => {
        const st = gsap.from(el, {
          opacity: 0,
          y: 28,
          duration: 0.7,
          delay: i * 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: el.parentElement, start: 'top 86%' },
        }).scrollTrigger;
        if (st) this.scrollTriggers.push(st);
      });

      ScrollTrigger.refresh();
    });
  }

  ngOnDestroy(): void {
    this.scrollTriggers.forEach((t) => t.kill());
    this.scrollTriggers = [];
  }
}
