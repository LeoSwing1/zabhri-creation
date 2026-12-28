export type Category = {
  id: string; slug: string; name_en: string; name_hi: string; icon: string; sort: number;
};

export type Variant = {
  id: string; product_id: string; label: string; price_delta: number;
  stock: number; track_stock: boolean; low_stock_at: number; sort: number;
};

export type Product = {
  id: string; slug: string; name_en: string; name_hi: string;
  blurb: string; description: string; category_id: string | null;
  price: number | null; mrp: number | null; tag: string | null; icon: string;
  images: string[]; metal: string | null; personalisable?: boolean;
  is_featured: boolean; is_active: boolean; sort: number; created_at: string;
  product_variants?: Variant[];
  categories?: Pick<Category, 'slug' | 'name_en' | 'name_hi'> | null;
};

export type StoreSettings = {
  id: number; free_ship_above: number; ship_flat: number;
  cod_enabled: boolean; cod_max: number;
  whatsapp_number: string; store_phone: string; store_email: string; announcement: string;
};

/** What the customer asked for on a personalised piece. Free text, trimmed. */
export type Personalisation = {
  engraving?: string;
  colour?: string;
  occasion?: string;
  message?: string;
};

export type OrderItem = {
  product_id: string | null; product_name: string; variant_label: string;
  unit_price: number; qty: number; line_total: number;
  personalisation?: Personalisation | null;
};

export type Order = {
  id: string; order_no: string; customer_name: string; phone: string; email: string | null;
  address: string; city: string; state: string; pincode: string;
  subtotal: number; shipping: number; total: number;
  payment_method: string; payment_status: 'unpaid' | 'paid' | 'refunded' | 'failed';
  razorpay_order_id: string | null; razorpay_payment_id: string | null;
  status: 'pending' | 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
  notes: string | null;
  courier: string | null;
  awb: string | null;
  tracking_url: string | null;
  dispatched_at: string | null;
  delivered_at: string | null;
  created_at: string;
  order_items?: OrderItem[];
};
