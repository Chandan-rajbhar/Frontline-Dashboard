import frontlineShield from '@/assets/frontline-shield.png';
import { DetailDialog } from '@/components/DetailDialog';
import { Sidebar } from '@/components/Sidebar';
import { Toast } from '@/components/Toast';
import { Button } from '@/components/ui/button';
import { DashboardProvider, useDashboard } from '@/context/DashboardContext';
import { BlogPage } from '@/pages/blog/BlogPage';
import { CustomOrdersPage } from '@/pages/custom-orders/CustomOrdersPage';
import { CustomersPage } from '@/pages/customers/CustomersPage';
import { FaqPage } from '@/pages/faq/FaqPage';
import { InboxPage } from '@/pages/inbox/InboxPage';
import { LoginPage } from '@/pages/login/LoginPage';
import { MarketingPage } from '@/pages/marketing/MarketingPage';
import { OverviewPage } from '@/pages/overview/OverviewPage';
import { PortfolioPage } from '@/pages/portfolio/PortfolioPage';
import { ProductsPage } from '@/pages/products/ProductsPage';
import { QuoteRequestsPage } from '@/pages/quote-requests/QuoteRequestsPage';
import { RegisterPage } from '@/pages/register/RegisterPage';
import { ReportsPage } from '@/pages/reports/ReportsPage';
import { SettingsPage } from '@/pages/settings/SettingsPage';
import { ShopOrdersPage } from '@/pages/shop-orders/ShopOrdersPage';
import { TestimonialsPage } from '@/pages/testimonials/TestimonialsPage';
import { cn } from '@/lib/utils';
import type { NavModule } from '@/types';

const PAGE_SUBTITLES: Record<NavModule, string> = {
  Overview: 'Storefront sales, open quote pipeline, and custom minting activity at a glance.',
  Products: 'Manage stock challenge coins, badges, pricing, and draft catalog items.',
  'Shop orders': 'Recent ready-to-ship storefront purchases and fulfillment status.',
  'Quote requests': 'Click any status chip to advance a quote, or click a row for full specs.',
  'Custom orders': 'Track custom coin and badge jobs from idea intake through final delivery.',
  Portfolio: 'Featured showcase pieces displayed across product and customer galleries.',
  'Customers and leads': 'Repeat buyers, organization leads, and newsletter subscription state.',
  Testimonials: 'Customer reviews, star ratings, and featured social proof.',
  FAQ: 'All 20 customer FAQs covering design revisions, mold fees, production, and fundraising.',
  Blog: 'Published guides and educational articles from Frontline Coins USA.',
  Marketing: 'Active promotions, seasonal banners, and subscriber email campaigns.',
  'Contact inbox': 'Incoming artwork questions, shipping inquiries, and support tickets.',
  Reports: 'Customer segment breakdown, pipeline conversion health, and weekly revenue.',
  Settings: 'Company contact details, team role capacity, and integration placeholders.',
};

function renderPage(activeNav: NavModule) {
  switch (activeNav) {
    case 'Overview':
      return <OverviewPage />;
    case 'Products':
      return <ProductsPage />;
    case 'Shop orders':
      return <ShopOrdersPage />;
    case 'Quote requests':
      return <QuoteRequestsPage />;
    case 'Custom orders':
      return <CustomOrdersPage />;
    case 'Portfolio':
      return <PortfolioPage />;
    case 'Customers and leads':
      return <CustomersPage />;
    case 'Testimonials':
      return <TestimonialsPage />;
    case 'FAQ':
      return <FaqPage />;
    case 'Blog':
      return <BlogPage />;
    case 'Marketing':
      return <MarketingPage />;
    case 'Contact inbox':
      return <InboxPage />;
    case 'Reports':
      return <ReportsPage />;
    case 'Settings':
      return <SettingsPage />;
  }
}

function DashboardShell() {
  const {
    activeNav,
    sidebarCollapsed,
    toggleSidebar,
    mobileMenuOpen,
    toggleMobileMenu,
    isRefreshing,
    refreshTable,
  } = useDashboard();

  return (
    <div className={cn('app-layout', sidebarCollapsed && 'is-collapsed')}>
      <Sidebar />
      <main className="app-main">
        <div className="sticky top-0 z-30 flex lg:hidden items-center justify-between gap-3 -mx-[14px] px-[14px] sm:-mx-[22px] sm:px-[22px] pt-[max(12px,env(safe-area-inset-top))] pb-3 mb-4 bg-page border-b border-line">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={toggleMobileMenu}
              aria-expanded={mobileMenuOpen}
              aria-controls="dashboard-sidebar"
              aria-label="Open navigation menu"
              className="inline-flex items-center justify-center w-9 h-9 rounded-[6px] bg-panel border border-line text-ink hover:bg-page transition-colors shrink-0"
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="18" x2="20" y2="18" />
              </svg>
            </button>
            <img
              src={frontlineShield}
              alt="Frontline Coins USA"
              className="w-7 h-8 object-contain shrink-0"
            />
            <span className="font-head text-[16px] font-semibold text-ink truncate">
              Frontline Coins USA
            </span>
          </div>
          <span className="text-[11.5px] font-semibold tracking-[0.08em] uppercase text-mute shrink-0">
            {activeNav}
          </span>
        </div>

        <div className="hidden lg:flex items-center gap-2.5 pb-3 mb-4 border-b border-line">
          <button
            type="button"
            onClick={toggleSidebar}
            aria-expanded={!sidebarCollapsed}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] text-mute hover:text-ink hover:bg-panel border border-transparent hover:border-line transition-colors"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.85"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M9 3v18" />
            </svg>
          </button>
          <span className="text-[12px] font-semibold tracking-[0.08em] uppercase text-ink/80">
            {activeNav}
          </span>
        </div>

        <header className="mb-5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h1 className="font-head text-[28px] font-semibold text-ink leading-tight">
              {activeNav}
            </h1>
            <Button
              variant="default"
              onClick={refreshTable}
              disabled={isRefreshing}
              aria-label={`Refresh ${activeNav} table`}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className={cn(isRefreshing && 'animate-spin')}
              >
                <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                <path d="M21 3v5h-5" />
              </svg>
              <span>Refresh</span>
            </Button>
          </div>
          <p className="text-[14px] text-mute mt-1">{PAGE_SUBTITLES[activeNav]}</p>
        </header>

        {renderPage(activeNav)}
      </main>

      <DetailDialog />
    </div>
  );
}

function AppRoot() {
  const { authView } = useDashboard();

  return (
    <>
      {authView === 'login' && <LoginPage />}
      {authView === 'register' && <RegisterPage />}
      {authView === 'dashboard' && <DashboardShell />}
      <Toast />
    </>
  );
}

export function App() {
  return (
    <DashboardProvider>
      <AppRoot />
    </DashboardProvider>
  );
}

export default App;
