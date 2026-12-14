import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  SEED_BLOGS,
  SEED_CUSTOMERS,
  SEED_CUSTOM_ORDERS,
  SEED_FAQS,
  SEED_INBOX,
  SEED_MARKETING,
  SEED_ORDERS,
  SEED_PORTFOLIO,
  SEED_PRODUCTS,
  SEED_QUOTES,
  SEED_TESTIMONIALS,
} from '@/data/seed';
import {
  CUSTOM_ORDER_STAGES,
  QUOTE_STATUS_CYCLE,
  type BlogPost,
  type CatalogType,
  type CustomerLead,
  type CustomOrder,
  type FaqItem,
  type InboxMessage,
  type MarketingItem,
  type NavModule,
  type PortfolioItem,
  type Product,
  type QuoteRequest,
  type ShopOrder,
  type Testimonial,
} from '@/types';

export type DatasetKey =
  | 'products'
  | 'orders'
  | 'quotes'
  | 'customOrders'
  | 'portfolio'
  | 'customers'
  | 'testimonials'
  | 'faqs'
  | 'blogs'
  | 'marketing'
  | 'inbox';

export interface DetailModalState {
  title: string;
  row: Record<string, unknown>;
  originalRow: object;
  mode: 'view' | 'edit' | 'create';
  dataset?: DatasetKey;
}

export interface OpenDetailOptions {
  mode?: 'view' | 'edit';
  dataset?: DatasetKey;
}

export interface NewProductInput {
  title: string;
  category: Product['category'];
  catalogType?: CatalogType;
  size: string;
  regularPrice: number;
  salePrice?: number;
  finish: string;
}

export type AuthView = 'login' | 'register' | 'dashboard';

export interface CurrentUser {
  name: string;
  email: string;
  role: string;
  initials: string;
}

interface ToastState {
  id: number;
  message: string;
}

interface DashboardContextValue {
  authView: AuthView;
  setAuthView: (view: AuthView) => void;
  currentUser: CurrentUser;
  login: (email: string) => void;
  register: (name: string, email: string, role: string) => void;
  logout: () => void;
  activeNav: NavModule;
  setActiveNav: (nav: NavModule) => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  toggleMobileMenu: () => void;
  refreshTick: number;
  isRefreshing: boolean;
  refreshTable: () => void;
  products: Product[];
  orders: ShopOrder[];
  quotes: QuoteRequest[];
  customOrders: CustomOrder[];
  portfolio: PortfolioItem[];
  customers: CustomerLead[];
  testimonials: Testimonial[];
  faqs: FaqItem[];
  blogs: BlogPost[];
  marketing: MarketingItem[];
  inbox: InboxMessage[];
  openQuotesCount: number;
  inProductionCount: number;
  addProduct: (input: NewProductInput) => void;
  cycleQuoteStatus: (quoteId: string) => void;
  advanceCustomOrder: (orderId: string) => void;
  convertQuoteToCustomOrder: (quote: QuoteRequest) => void;
  publishOrderToPortfolio: (order: CustomOrder) => void;
  detail: DetailModalState | null;
  openDetail: (title: string, row: object, options?: OpenDetailOptions) => void;
  openCreate: (title: string, dataset: DatasetKey, templateRow: Record<string, unknown>) => void;
  setDetailMode: (mode: 'view' | 'edit') => void;
  closeDetail: () => void;
  createRecord: (
    dataset: DatasetKey,
    newRow: Record<string, unknown>,
    label?: string
  ) => void;
  updateRecord: (
    dataset: DatasetKey,
    originalRow: object,
    updatedRow: Record<string, unknown>,
    label?: string
  ) => Record<string, unknown>;
  deleteRecord: (dataset: DatasetKey, targetRow: object, label?: string) => void;
  toast: ToastState | null;
  showToast: (message: string) => void;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

const OPEN_QUOTE_STATUSES = new Set(['New', 'Contacted', 'Quote Sent']);

const DEFAULT_USER: CurrentUser = {
  name: 'Mint W.',
  email: 'mint@frontlinecoinsusa.com',
  role: 'Admin',
  initials: 'MW',
};

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const [authView, setAuthView] = useState<AuthView>('login');
  const [currentUser, setCurrentUser] = useState<CurrentUser>(DEFAULT_USER);
  const [activeNav, setActiveNavState] = useState<NavModule>('Overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [refreshTick, setRefreshTick] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const refreshTimerRef = useRef<number | null>(null);

  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [orders, setOrders] = useState<ShopOrder[]>(SEED_ORDERS);
  const [quotes, setQuotes] = useState<QuoteRequest[]>(SEED_QUOTES);
  const [customOrders, setCustomOrders] = useState<CustomOrder[]>(SEED_CUSTOM_ORDERS);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(SEED_PORTFOLIO);
  const [customers, setCustomers] = useState<CustomerLead[]>(SEED_CUSTOMERS);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(SEED_TESTIMONIALS);
  const [faqs, setFaqs] = useState<FaqItem[]>(SEED_FAQS);
  const [blogs, setBlogs] = useState<BlogPost[]>(SEED_BLOGS);
  const [marketing, setMarketing] = useState<MarketingItem[]>(SEED_MARKETING);
  const [inbox, setInbox] = useState<InboxMessage[]>(SEED_INBOX);

  const [detail, setDetail] = useState<DetailModalState | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastSeqRef = useRef<number>(0);

  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastSeqRef.current += 1;
    const id = toastSeqRef.current;
    setToast({ id, message });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 1800);
  }, []);

  const setActiveNav = useCallback((nav: NavModule) => {
    setActiveNavState(nav);
    setMobileMenuOpen(false);
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  const toggleMobileMenu = useCallback(() => {
    setMobileMenuOpen((prev) => !prev);
  }, []);

  const login = useCallback(
    (email: string) => {
      const normalized = email.trim().toLowerCase();
      if (normalized === DEFAULT_USER.email) {
        setCurrentUser(DEFAULT_USER);
      } else {
        const localPart = normalized.split('@')[0] || 'Admin';
        const prettyName = localPart
          .split(/[._-]+/)
          .filter(Boolean)
          .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
          .join(' ');
        setCurrentUser({
          name: prettyName || 'Admin User',
          email: normalized,
          role: 'Admin',
          initials: computeInitials(prettyName || 'Admin User'),
        });
      }
      setAuthView('dashboard');
      showToast('Signed in to Frontline Coins USA');
    },
    [showToast]
  );

  const register = useCallback(
    (name: string, email: string, role: string) => {
      const trimmed = name.trim();
      setCurrentUser({
        name: trimmed,
        email: email.trim().toLowerCase(),
        role,
        initials: computeInitials(trimmed),
      });
      setAuthView('dashboard');
      showToast(`Welcome, ${trimmed}`);
    },
    [showToast]
  );

  const logout = useCallback(() => {
    setDetail(null);
    setMobileMenuOpen(false);
    setAuthView('login');
    showToast('Signed out');
  }, [showToast]);

  const refreshTable = useCallback(() => {
    if (refreshTimerRef.current !== null) {
      window.clearTimeout(refreshTimerRef.current);
    }
    setIsRefreshing(true);
    setRefreshTick((prev) => prev + 1);
    showToast(`${activeNav} table refreshed`);
    refreshTimerRef.current = window.setTimeout(() => {
      setIsRefreshing(false);
    }, 350);
  }, [activeNav, showToast]);

  const addProduct = useCallback(
    (input: NewProductInput) => {
      setProducts((prev) => {
        const nextId = prev.reduce((max, p) => Math.max(max, p.id), 2500) + 1;
        const effectivePrice =
          input.salePrice !== undefined ? input.salePrice : input.regularPrice;
        const created: Product = {
          id: nextId,
          title: input.title,
          category: input.category,
          catalogType: input.catalogType ?? 'Shop',
          price: effectivePrice,
          regularPrice: input.regularPrice,
          ...(input.salePrice !== undefined ? { salePrice: input.salePrice } : {}),
          size: input.size || '2 inch',
          finish: input.finish || 'Antique Silver',
          status: 'Draft',
        };
        return [created, ...prev];
      });
      showToast(`Added "${input.title}" as Draft`);
    },
    [showToast]
  );

  const cycleQuoteStatus = useCallback(
    (quoteId: string) => {
      let updatedStatus = '';
      setQuotes((prev) =>
        prev.map((q) => {
          if (q.id !== quoteId) return q;
          const idx = QUOTE_STATUS_CYCLE.indexOf(q.status);
          const nextStatus = QUOTE_STATUS_CYCLE[(idx + 1) % QUOTE_STATUS_CYCLE.length];
          updatedStatus = nextStatus;
          return { ...q, status: nextStatus };
        })
      );
      if (updatedStatus) {
        showToast(`${quoteId} is now ${updatedStatus}`);
      }
    },
    [showToast]
  );

  const advanceCustomOrder = useCallback(
    (orderId: string) => {
      let nextStageName = '';
      setCustomOrders((prev) =>
        prev.map((order) => {
          if (order.id !== orderId) return order;
          const idx = CUSTOM_ORDER_STAGES.indexOf(order.stage);
          if (idx === -1 || idx >= CUSTOM_ORDER_STAGES.length - 1) return order;
          const nextStage = CUSTOM_ORDER_STAGES[idx + 1];
          nextStageName = nextStage;
          return { ...order, stage: nextStage };
        })
      );
      if (nextStageName) {
        showToast(`${orderId} moved to ${nextStageName}`);
      }
    },
    [showToast]
  );

  const convertQuoteToCustomOrder = useCallback(
    (quote: QuoteRequest) => {
      const nextNum =
        customOrders.reduce((max, o) => {
          const parsed = Number.parseInt(o.id.replace(/\D/g, ''), 10);
          return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
        }, 218) + 1;
      const newOrderId = `C-${nextNum}`;
      const newOrder: CustomOrder = {
        id: newOrderId,
        customer: quote.org,
        product: quote.product,
        qty: quote.qty,
        amount: Math.max(450, Math.round(quote.qty * 5.25)),
        neededBy: quote.neededBy,
        rush: false,
        designer: 'Designer Mint',
        revisions: 0,
        stage: 'Idea Received',
        finish: quote.finish,
        notes: `${quote.purpose} (from ${quote.id})`,
        fundraising: quote.fundraising,
      };

      setCustomOrders((prev) => [newOrder, ...prev]);
      setQuotes((prev) =>
        prev.map((q) => (q.id === quote.id ? { ...q, status: 'Won' } : q))
      );
      setDetail({
        title: `Custom Order ${newOrderId}`,
        row: { ...newOrder },
        originalRow: newOrder,
        mode: 'view',
        dataset: 'customOrders',
      });
      setActiveNav('Custom orders');
      showToast(`Created ${newOrderId} from ${quote.id}`);
    },
    [customOrders, setActiveNav, showToast]
  );

  const publishOrderToPortfolio = useCallback(
    (order: CustomOrder) => {
      const title = `${order.customer} ${order.product}`;
      setPortfolio((prev) => {
        if (prev.some((p) => p.title === title)) return prev;
        const maxOrder = prev.reduce((m, p) => Math.max(m, p.order), 0);
        return [
          {
            title,
            productType: order.product,
            customerType: order.fundraising ? 'Nonprofit / Fundraising' : 'Custom Client',
            featured: 'Yes',
            order: maxOrder + 1,
          },
          ...prev,
        ];
      });
      showToast(`Added "${title}" to Portfolio`);
    },
    [showToast]
  );

  const openDetail = useCallback(
    (title: string, row: object, options?: OpenDetailOptions) => {
      setDetail({
        title,
        row: { ...(row as Record<string, unknown>) },
        originalRow: row,
        mode: options?.mode ?? 'view',
        dataset: options?.dataset,
      });
    },
    []
  );

  const openCreate = useCallback(
    (title: string, dataset: DatasetKey, templateRow: Record<string, unknown>) => {
      setDetail({
        title,
        row: { ...templateRow },
        originalRow: templateRow,
        mode: 'create',
        dataset,
      });
    },
    []
  );

  const setDetailMode = useCallback((mode: 'view' | 'edit') => {
    setDetail((prev) => (prev ? { ...prev, mode } : null));
  }, []);

  const closeDetail = useCallback(() => {
    setDetail(null);
  }, []);

  const createRecord = useCallback(
    (dataset: DatasetKey, newRow: Record<string, unknown>, label?: string) => {
      const prependTo = <T extends object>(list: T[]): T[] => [
        newRow as unknown as T,
        ...list,
      ];

      switch (dataset) {
        case 'products':
          setProducts((prev) => prependTo(prev));
          break;
        case 'orders':
          setOrders((prev) => prependTo(prev));
          break;
        case 'quotes':
          setQuotes((prev) => prependTo(prev));
          break;
        case 'customOrders':
          setCustomOrders((prev) => prependTo(prev));
          break;
        case 'portfolio':
          setPortfolio((prev) => prependTo(prev));
          break;
        case 'customers':
          setCustomers((prev) => prependTo(prev));
          break;
        case 'testimonials':
          setTestimonials((prev) => prependTo(prev));
          break;
        case 'faqs':
          setFaqs((prev) => prependTo(prev));
          break;
        case 'blogs':
          setBlogs((prev) => prependTo(prev));
          break;
        case 'marketing':
          setMarketing((prev) => prependTo(prev));
          break;
        case 'inbox':
          setInbox((prev) => prependTo(prev));
          break;
      }

      setDetail(null);
      showToast(label ? `Added ${label}` : 'Record added');
    },
    [showToast]
  );

  const updateRecord = useCallback(
    (
      dataset: DatasetKey,
      originalRow: object,
      updatedRow: Record<string, unknown>,
      label?: string
    ) => {
      let normalized = { ...updatedRow };
      if (dataset === 'products') {
        const reg = Number(normalized.regularPrice) || 0;
        const hasSale =
          normalized.salePrice !== undefined &&
          normalized.salePrice !== null &&
          normalized.salePrice !== '';
        const sale = hasSale ? Number(normalized.salePrice) : undefined;
        normalized = {
          ...normalized,
          regularPrice: reg,
          salePrice: sale,
          price: sale !== undefined ? sale : reg,
        };
        if (sale === undefined) {
          delete normalized.salePrice;
        }
      }

      const replaceIn = <T extends object>(list: T[]): T[] =>
        list.map((item) => (item === originalRow ? (normalized as unknown as T) : item));

      switch (dataset) {
        case 'products':
          setProducts((prev) => replaceIn(prev));
          break;
        case 'orders':
          setOrders((prev) => replaceIn(prev));
          break;
        case 'quotes':
          setQuotes((prev) => replaceIn(prev));
          break;
        case 'customOrders':
          setCustomOrders((prev) => replaceIn(prev));
          break;
        case 'portfolio':
          setPortfolio((prev) => replaceIn(prev));
          break;
        case 'customers':
          setCustomers((prev) => replaceIn(prev));
          break;
        case 'testimonials':
          setTestimonials((prev) => replaceIn(prev));
          break;
        case 'faqs':
          setFaqs((prev) => replaceIn(prev));
          break;
        case 'blogs':
          setBlogs((prev) => replaceIn(prev));
          break;
        case 'marketing':
          setMarketing((prev) => replaceIn(prev));
          break;
        case 'inbox':
          setInbox((prev) => replaceIn(prev));
          break;
      }

      setDetail((prev) =>
        prev && prev.originalRow === originalRow
          ? {
              ...prev,
              row: normalized,
              originalRow: normalized,
              mode: 'view',
            }
          : prev
      );
      showToast(label ? `Updated ${label}` : 'Changes saved');
      return normalized;
    },
    [showToast]
  );

  const deleteRecord = useCallback(
    (dataset: DatasetKey, targetRow: object, label?: string) => {
      const removeFrom = <T extends object>(list: T[]): T[] =>
        list.filter((item) => item !== targetRow);

      switch (dataset) {
        case 'products':
          setProducts((prev) => removeFrom(prev));
          break;
        case 'orders':
          setOrders((prev) => removeFrom(prev));
          break;
        case 'quotes':
          setQuotes((prev) => removeFrom(prev));
          break;
        case 'customOrders':
          setCustomOrders((prev) => removeFrom(prev));
          break;
        case 'portfolio':
          setPortfolio((prev) => removeFrom(prev));
          break;
        case 'customers':
          setCustomers((prev) => removeFrom(prev));
          break;
        case 'testimonials':
          setTestimonials((prev) => removeFrom(prev));
          break;
        case 'faqs':
          setFaqs((prev) => removeFrom(prev));
          break;
        case 'blogs':
          setBlogs((prev) => removeFrom(prev));
          break;
        case 'marketing':
          setMarketing((prev) => removeFrom(prev));
          break;
        case 'inbox':
          setInbox((prev) => removeFrom(prev));
          break;
      }

      setDetail((prev) => (prev && prev.originalRow === targetRow ? null : prev));
      showToast(label ? `Deleted ${label}` : 'Record deleted');
    },
    [showToast]
  );

  const openQuotesCount = useMemo(
    () => quotes.filter((q) => OPEN_QUOTE_STATUSES.has(q.status)).length,
    [quotes]
  );

  const inProductionCount = useMemo(
    () => customOrders.filter((c) => c.stage === 'In Production').length,
    [customOrders]
  );

  const value: DashboardContextValue = {
    authView,
    setAuthView,
    currentUser,
    login,
    register,
    logout,
    activeNav,
    setActiveNav,
    sidebarCollapsed,
    toggleSidebar,
    mobileMenuOpen,
    setMobileMenuOpen,
    toggleMobileMenu,
    refreshTick,
    isRefreshing,
    refreshTable,
    products,
    orders,
    quotes,
    customOrders,
    portfolio,
    customers,
    testimonials,
    faqs,
    blogs,
    marketing,
    inbox,
    openQuotesCount,
    inProductionCount,
    addProduct,
    cycleQuoteStatus,
    advanceCustomOrder,
    convertQuoteToCustomOrder,
    publishOrderToPortfolio,
    detail,
    openDetail,
    openCreate,
    setDetailMode,
    closeDetail,
    createRecord,
    updateRecord,
    deleteRecord,
    toast,
    showToast,
  };

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return ctx;
}
