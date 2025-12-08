import { CommonModule } from '@angular/common';
import { Component, computed, EventEmitter, Input, input, Output, signal } from '@angular/core';
import { Product } from '../../services/product/product';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { FormsModule } from '@angular/forms';
import { TruncatePipe } from '../../pipes/truncate.pipe';
@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatPaginatorModule,

    TruncatePipe,
  ],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss',
})
export class ProductCard {
  private _product = signal<Product | null>(null);

  @Input()
  set product(value: Product) {
    this._product.set(value);
  }

  // 🔥 Getter للمنتج
  get product(): Product | null {
    return this._product();
  }

  @Output() delete = new EventEmitter<number>();
  @Output() addToCart = new EventEmitter<Product>();
  @Output() quickView = new EventEmitter<Product>();

  // 🔥 Signal للمفضلة
  isFavorite = signal(false);

  // 🔥 Computed Signals
  starsArray = computed(() => {
    const product = this._product();
    if (!product) return [];

    const rate = Math.round(product.rating.rate);
    return Array(5)
      .fill(0)
      .map((_, index) => (index < rate ? 'filled' : 'empty'));
  });

  hasDiscount = computed(() => {
    const product = this._product();
    return product ? product.price > 100 : false;
  });

  originalPrice = computed(() => {
    const product = this._product();
    return product ? product.price * 1.2 : 0;
  });

  isOutOfStock = computed(() => {
    const product = this._product();
    return product ? product.rating.count === 0 : false;
  });

  // 🔥 دوال المعالجة
  onDelete(): void {
    const product = this._product();
    if (product) {
      this.delete.emit(product.id);
    }
  }

  onAddToCart(): void {
    const product = this._product();
    if (product) {
      this.addToCart.emit(product);
    }
  }

  onQuickView(): void {
    const product = this._product();
    if (product) {
      this.quickView.emit(product);
    }
  }

  toggleFavorite(): void {
    this.isFavorite.update((value) => !value);
  }
}
