import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PrediccionService {
  private readonly baseUrl = 'http://localhost:8080/api/v1';

  constructor(private readonly http: HttpClient) {}

  obtenerPrediccion(historialPrecios: number[]): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/predecir`, {
      historial_precios: historialPrecios
    });
  }
}
