export interface PriceList {
  id: number;
  filename: string;
  list_date: string;
  uploaded_at: string;
  product_count: number;
}

export interface Category {
  id: number;
  name: string;
  markup_percent: number | null;
}

export interface Product {
  id: number;
  category_id: number;
  name: string;
  list_price: number;
  cash_price: number;
  markup_percent: number | null;
  is_active: number;
  last_seen_in: number | null;
  created_at: string;
  updated_at: string;
}

export interface ProductWithCategory extends Product {
  category_name: string;
  category_markup: number | null;
  effective_markup: number;
  sell_price: number;
}

export interface ParsedProduct {
  category: string;
  name: string;
  list_price: number;
  cash_price: number;
}

export interface ParseResult {
  date: string;
  products: ParsedProduct[];
}

export interface DiffResult {
  new_products: ParsedProduct[];
  price_changed: {
    product: ProductWithCategory;
    new_list_price: number;
    new_cash_price: number;
  }[];
  unchanged: number;
  removed: Product[];
}

export interface Settings {
  default_markup: number;
}
