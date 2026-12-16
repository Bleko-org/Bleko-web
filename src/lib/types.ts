export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  old_price: number | null;
  description: string;
  specs: string[];
  images: string[];
  featured: boolean;
  in_stock?: boolean;
  created_at: string;
  updated_at?: string;
};

export type Category = {
  id?: string;
  slug: string;
  label: string;
  nav_label: string;
  emoji: string;
  image_url?: string;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
};

export type SiteSettings = {
  id: number;
  site_name: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  instagram: string;
  instagram_handle: string;
  address: string;
  announcement_1: string;
  announcement_2: string;
  announcement_3: string;
  footer_about: string;
};

export type HeroContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  cta_text: string;
  cta_href: string;
  image_url?: string;
  mobile_image_url?: string;
};

export type GiftBannerContent = {
  title: string;
  subtitle: string;
  cta_text: string;
  cta_href: string;
  image_url?: string;
};

export type NewsletterContent = {
  title: string;
  subtitle: string;
};

export type AboutContent = {
  heading: string;
  paragraphs: string[];
  closing: string;
};

export type CmsContentMap = {
  hero: HeroContent;
  gift_banner: GiftBannerContent;
  newsletter: NewsletterContent;
  about: AboutContent;
};

export type Inquiry = {
  id: string;
  name: string;
  email: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

export type NewsletterSubscriber = {
  id: string;
  email: string;
  created_at: string;
};

export type OrderItem = {
  id: string;
  name: string;
  price: number;
  qty: number;
  image?: string;
};

export type Order = {
  id: string;
  order_number: string;
  customer_name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  payment_method: "razorpay" | "cod";
  payment_status: "pending" | "paid" | "failed" | "cod";
  order_status: "confirmed" | "packed" | "shipped" | "delivered" | "cancelled";
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  created_at: string;
};

export type ProductReview = {
  id: string;
  product_id: string;
  customer_name: string;
  rating: number;
  comment: string;
  created_at: string;
  products?: { name: string } | null;
};
