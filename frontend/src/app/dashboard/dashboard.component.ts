import { AfterViewInit, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { Observable } from 'rxjs';
import { map, switchMap, tap } from 'rxjs/operators';

import { PrediccionService } from '../services/prediccion.service';

Chart.register(...registerables);

interface PrediccionResponse {
  prediccion: number;
  tamanio_historial: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit, AfterViewInit {
  private readonly historialPrecios: number[] = [];
  precioRealSiguiente: number | null = null;
  prediccionActual: number | null = null;
  errorAbsoluto: number | null = null;
  private chart: Chart | null = null;
  private readonly binanceUrl =
    'https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=1m&limit=61';

  constructor(
    private readonly prediccionService: PrediccionService,
    private readonly http: HttpClient
  ) {
    this.inicializarHistorial();
  }

  ngOnInit(): void {
    this.cargarDatosReales().subscribe({
      error: (error) => {
        console.error('Error al cargar datos reales', error);
      }
    });
  }

  ngAfterViewInit(): void {
    this.inicializarGrafica();
    this.actualizarGrafica();
  }

  obtenerPrediccion(): void {
    this.cargarDatosReales()
      .pipe(
        switchMap(() =>
          this.prediccionService.obtenerPrediccion(this.historialPrecios.slice(0, 60))
        )
      )
      .subscribe({
        next: (respuesta) => {
          const prediccion = (respuesta as PrediccionResponse).prediccion;
          if (typeof prediccion === 'number') {
            this.prediccionActual = prediccion;
            if (this.precioRealSiguiente !== null) {
              this.errorAbsoluto = Math.abs(this.precioRealSiguiente - prediccion);
            }
            this.actualizarGrafica();
          }
          console.log('Prediccion recibida', respuesta);
        },
        error: (error) => {
          console.error('Error al predecir', error);
        }
      });
  }

  private cargarDatosReales(): Observable<number[]> {
    return this.http.get<unknown[][]>(this.binanceUrl).pipe(
      map((respuesta) => respuesta.map((fila) => parseFloat(fila[4] as string))),
      tap((precios) => {
        const historial = precios.slice(0, 60);
        this.precioRealSiguiente = precios[60] ?? null;
        this.historialPrecios.length = 0;
        this.historialPrecios.push(...historial);
        this.actualizarGrafica();
      })
    );
  }

  private inicializarHistorial(): void {
    for (let i = 0; i < 60; i += 1) {
      this.historialPrecios.push(60000 + i * 5);
    }
  }

  private inicializarGrafica(): void {
    const canvas = document.getElementById('bitcoinChart') as HTMLCanvasElement | null;
    if (!canvas) {
      return;
    }

    const datasetHistorial: any = {
      label: 'Precio BTC (1m)',
      data: [...this.historialPrecios, null],
      borderColor: '#4b5563',
      backgroundColor: 'transparent',
      pointBackgroundColor: this.obtenerColoresPuntos(),
      pointRadius: this.obtenerRadiosPuntos(),
      tension: 0.2
    };

    const datasetReal: any = {
      label: 'Precio Real (min 61)',
      data: new Array(60).fill(null).concat(this.precioRealSiguiente),
      borderColor: 'transparent',
      backgroundColor: 'transparent',
      pointBackgroundColor: '#111827',
      pointRadius: 6,
      showLine: false
    };

    const datasetPrediccion: any = {
      label: 'Prediccion IA (min 61)',
      data: new Array(60).fill(null).concat(this.prediccionActual),
      borderColor: 'transparent',
      backgroundColor: 'transparent',
      pointBackgroundColor: '#f59e0b',
      pointRadius: 6,
      showLine: false
    };

    const config: ChartConfiguration<'line'> = {
      type: 'line',
      data: {
        labels: this.historialPrecios.map((_, index) => `${index + 1}`).concat('61'),
        datasets: [datasetHistorial, datasetReal, datasetPrediccion]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    };

    this.chart = new Chart(canvas, config);
  }

  private actualizarGrafica(): void {
    if (!this.chart) {
      return;
    }

    this.chart.data.labels = this.historialPrecios.map((_, index) => `${index + 1}`).concat('61');

    const datasetHistorial = this.chart.data.datasets[0] as any;
    datasetHistorial.data = [...this.historialPrecios, null];
    datasetHistorial.pointBackgroundColor = this.obtenerColoresPuntos();
    datasetHistorial.pointRadius = this.obtenerRadiosPuntos();

    const datasetReal = this.chart.data.datasets[1] as any;
    datasetReal.data = new Array(60).fill(null).concat(this.precioRealSiguiente);

    const datasetPrediccion = this.chart.data.datasets[2] as any;
    datasetPrediccion.data = new Array(60).fill(null).concat(this.prediccionActual);
    this.chart.update();
  }

  private obtenerColoresPuntos(): string[] {
    return this.historialPrecios.map(() => '#4b5563');
  }

  private obtenerRadiosPuntos(): number[] {
    return this.historialPrecios.map(() => 3);
  }
}
