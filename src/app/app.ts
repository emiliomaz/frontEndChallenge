import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Product } from './services/product';

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule, RouterOutlet],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  productData: any[] = [];
  selectedProduct: any = null;
  inputId: string = '';

  protected readonly title = signal('product');

  constructor(private productService: Product) {}

  ngOnInit() {
    this.recargarInventario();
  }

  // Refresca inventario
  recargarInventario() {
    this.productService.productList().subscribe({
      next: (data: any[]) => {
        this.productData = data || [];
        console.log("Inventario actualizado:", this.productData);
      },
      error: () => {
        alert("Error al recargar el inventario.");
      }
    });
  }

  // Buscar producto por ID
  buscar() {
    if (!/^[1-9]\d*$/.test(this.inputId)) {
      alert('Dato incorrecto: ingrese un número entero positivo.');
      this.selectedProduct = null;
      return;
    }

    const id = parseInt(this.inputId, 10);

    this.productService.getProductById(id).subscribe({
      next: (data: any) => {
        this.selectedProduct = { ...data };
      },
      error: (err) => {
        console.error('Error al obtener producto:', err);
        alert('No se encontró el producto');
        this.selectedProduct = null;
      }
    });
  }

  // Crear producto
  crear() {
    if (!this.selectedProduct?.name || !this.selectedProduct?.description ||
        this.selectedProduct.price == null || this.selectedProduct.stock == null) {
      alert('Todos los campos deben estar llenos.');
      return;
    }

    this.selectedProduct.status = (this.selectedProduct.stock > 0) ? 'Activo' : 'Inactivo';

    this.productService.createProduct(this.selectedProduct).subscribe({
      next: (created: any) => {
        alert("Producto creado correctamente");
        this.recargarInventario();
        this.selectedProduct = null;
      },
      error: err => {
        console.error('Error creando producto:', err);
        alert('Error al crear el producto.');
      }
    });
  }

  // Modificar producto
  modificar() {
    if (!this.selectedProduct || !this.selectedProduct.id) {
      alert("Debe seleccionar un producto primero con Buscar");
      return;
    }

    const productoActualizado = {
      id: this.selectedProduct.id,
      name: this.selectedProduct.name,
      description: this.selectedProduct.description,
      price: this.selectedProduct.price,
      stock: this.selectedProduct.stock,
      status: (this.selectedProduct.stock > 0) ? 'Activo' : 'Inactivo'
    };

    this.productService.updateProduct(this.selectedProduct.id, productoActualizado).subscribe({
      next: () => {
        alert("Producto modificado correctamente");
        this.recargarInventario();
      },
      error: (err) => {
        console.error(err);
        alert("Error al modificar el producto");
      }
    });
  }

  // Eliminar producto (resta stock)
  eliminar() {
    if (!/^[1-9]\d*$/.test(this.inputId)) {
      alert("Ingrese un ID válido para eliminar.");
      return;
    }

    let id = parseInt(this.inputId, 10);

    this.productService.getProductById(id).subscribe({
      next: (data: any) => {
        if (!data) {
          alert("No se encontró el producto con ese ID.");
          return;
        }

        if (data.stock > 0) {
          data.stock -= 1;
        } else {
          alert("Ya no hay más stock de este producto.");
          return;
        }

        data.status = data.stock === 0 ? "Inactivo" : "Activo";

        this.productService.deleteProduct(id, data).subscribe({
          next: () => {
            alert(`Se actualizó el producto ${data.name}. Nuevo stock: ${data.stock}`);
            this.recargarInventario();
          },
          error: () => {
            alert("Error al intentar eliminar el producto.");
          }
        });
      },
      error: () => {
        alert("No se encontró el producto.");
      }
    });
  }
}
