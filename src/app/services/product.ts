import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Product {
  private apiUrl = 'https://localhost:44393/api/Products';

  constructor(private http: HttpClient) {}

  // Trae todos los productos
  productList(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  // Buscar producto por ID
  getProductById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  // Crear producto
  createProduct(product: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, product);
  }

  // Modificar producto por ID
  updateProduct(id: number, product: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, product);
  }

  // PUT especial para "eliminar" = restar stock
  deleteProduct(id: number, product: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, product);
  }
}
