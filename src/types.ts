export const CATEGORIES = [
  'Challenge Coins',
  'Lapel Pins',
  'Police, Fire & EMS Badges',
  'Key Chains',
  'Medals',
  'Bottle Openers',
  'Trail/Vehicle Badges',
  'Poker Chips',
  'Patches',
  'Labels/Stickers',
  'Custom Apparel',
] as const;

export type ProductCategory = (typeof CATEGORIES)[number];

export type CatalogType = 'Shop' | 'Custom' | 'Swag';

export const NAV_MODULES = [
  'Overview',
  'Quote requests',
  'Custom orders',
  'Products',
  'Shop orders',
  'Portfolio',
  'Testimonials',
  'FAQ',
  'Blog',
  'Customers and leads',
  'Marketing',
  'Contact inbox',
  'Reports',
  'Settings',
] as const;

export type NavModule = (typeof NAV_MODULES)[number];

export const QUOTE_STATUS_CYCLE = [
  'New',
  'Contacted',
  'Quote Sent',
  'Won',
  'Lost',
] as const;

export type QuoteStatus = (typeof QUOTE_STATUS_CYCLE)[number];

export const CUSTOM_ORDER_STAGES = [
  'Idea Received',
  'Design in Progress',
  'Revision Requested',
  'Design Approved',
  'In Production',
  'Shipped',
  'Delivered',
] as const;

export type CustomOrderStage = (typeof CUSTOM_ORDER_STAGES)[number];

export const WEBSITE_STEP_BY_STAGE: Record<CustomOrderStage, string> = {
  'Idea Received': 'Step 1 · Share Your Idea',
  'Design in Progress': 'Step 2 · We Design It',
  'Revision Requested': 'Step 2 · We Design It',
  'Design Approved': 'Step 3 · Approve & Produce',
  'In Production': 'Step 3 · Approve & Produce',
  Shipped: 'Step 4 · Delivered to You',
  Delivered: 'Step 4 · Delivered to You',
};

export type StatusValue =
  | 'Won'
  | 'Delivered'
  | 'Approved'
  | 'Published'
  | 'Paid'
  | 'Subscribed'
  | 'Active'
  | 'Replied'
  | 'Processing'
  | 'Quote Sent'
  | 'In Production'
  | 'Pending'
  | 'Design in Progress'
  | 'Draft'
  | 'New'
  | 'Contacted'
  | 'Idea Received'
  | 'Shipped'
  | 'Design Approved'
  | 'Lost'
  | 'Cancelled'
  | 'Refunded'
  | 'Revision Requested'
  | 'Unsubscribed'
  | 'Closed';

export interface Product {
  id: number;
  title: string;
  category: ProductCategory;
  catalogType?: CatalogType;
  price: number;
  regularPrice: number;
  salePrice?: number;
  size: string;
  finish: string;
  status: 'Published' | 'Draft';
}

export interface ShopOrder {
  orderNo: string;
  customer: string;
  items: string;
  total: number;
  payment: 'Paid' | 'Pending' | 'Refunded';
  fulfillment: 'Delivered' | 'Shipped' | 'Processing' | 'Cancelled';
  date: string;
  shipTo: string;
  tracking: string;
}

export interface QuoteRequest {
  id: string;
  contact: string;
  org: string;
  customerType: string;
  product: ProductCategory;
  qty: number;
  neededBy: string;
  status: QuoteStatus;
  size: string;
  shape: string;
  finish: string;
  purpose: string;
  source: string;
  fundraising?: boolean;
  quoteFileName?: string;
  quoteFileSize?: string;
  quoteFileUrl?: string;
}

export interface CustomOrder {
  id: string;
  customer: string;
  product: ProductCategory;
  qty: number;
  amount: number;
  neededBy: string;
  rush: boolean;
  designer: string;
  revisions: number;
  stage: CustomOrderStage;
  finish: string;
  notes: string;
  fundraising?: boolean;
}

export interface PortfolioItem {
  title: string;
  productType: ProductCategory;
  customerType: string;
  featured: string;
  order: number;
}

export interface CustomerLead {
  name: string;
  type: string;
  orders: number;
  lifetimeValue: number;
  lastActivity: string;
  source: string;
  subscribed: 'Subscribed' | 'Unsubscribed';
}

export interface Testimonial {
  customer: string;
  organization: string;
  rating: number;
  review: string;
  status: 'Approved' | 'Pending';
  featured: string;
}

export interface FaqItem {
  question: string;
  category: string;
  answer: string;
  status: 'Published' | 'Draft';
}

export interface BlogPost {
  id: number;
  title: string;
  category: string;
  author: string;
  publishedDate: string;
  excerpt: string;
  content: string;
  url: string;
  status: 'Published' | 'Draft';
}

export interface MarketingItem {
  item: string;
  detail: string;
  status: 'Active' | 'Draft' | 'Closed';
}

export interface InboxMessage {
  name: string;
  email: string;
  subject: string;
  assignee: string;
  status: 'New' | 'Replied' | 'Closed';
}
