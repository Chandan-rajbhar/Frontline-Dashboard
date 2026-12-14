import { useEffect, type ReactNode } from 'react';
import frontlineShield from '@/assets/frontline-shield.png';
import { useDashboard } from '@/context/DashboardContext';
import { cn } from '@/lib/utils';
import type { NavModule } from '@/types';

const SIDEBAR_GROUPS: Array<{ label?: string; items: NavModule[] }> = [
  { items: ['Overview'] },
  { label: 'Custom Pipeline', items: ['Quote requests', 'Custom orders'] },
  { label: 'Storefront', items: ['Products', 'Shop orders'] },
  { label: 'Website & Content', items: ['Portfolio', 'Testimonials', 'FAQ', 'Blog'] },
  { label: 'CRM & Support', items: ['Customers and leads', 'Marketing', 'Contact inbox'] },
  { label: 'System', items: ['Reports', 'Settings'] },
];

function NavIcon({ module }: { module: NavModule }) {
  const props = {
    width: 17,
    height: 17,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.85,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    className: 'shrink-0',
  };

  const icons: Record<NavModule, ReactNode> = {
    Overview: (
      <svg {...props}>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
    Products: (
      <svg {...props}>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
      </svg>
    ),
    'Shop orders': (
      <svg {...props}>
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
        <path d="M3 6h18" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
    ),
    'Quote requests': (
      <svg {...props}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
        <path d="M16 13H8" />
        <path d="M16 17H8" />
      </svg>
    ),
    'Custom orders': (
      <svg {...props}>
        <rect x="3" y="4" width="5" height="16" rx="1" />
        <rect x="10" y="4" width="5" height="11" rx="1" />
        <rect x="17" y="4" width="4" height="14" rx="1" />
      </svg>
    ),
    Portfolio: (
      <svg {...props}>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="m21 15-5-5L5 21" />
      </svg>
    ),
    'Customers and leads': (
      <svg {...props}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    Testimonials: (
      <svg {...props}>
        <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ),
    FAQ: (
      <svg {...props}>
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
    Blog: (
      <svg {...props}>
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    ),
    Marketing: (
      <svg {...props}>
        <path d="m3 11 18-5v12L3 14v-3z" />
        <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
      </svg>
    ),
    'Contact inbox': (
      <svg {...props}>
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </svg>
    ),
    Reports: (
      <svg {...props}>
        <path d="M3 3v18h18" />
        <path d="M18 17V9" />
        <path d="M13 17V5" />
        <path d="M8 17v-3" />
      </svg>
    ),
    Settings: (
      <svg {...props}>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  };

  return <>{icons[module]}</>;
}

export function Sidebar() {
  const {
    activeNav,
    setActiveNav,
    openQuotesCount,
    sidebarCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen,
    currentUser,
    logout,
  } = useDashboard();

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen, setMobileMenuOpen]);

  return (
    <>
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy/50 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        id="dashboard-sidebar"
        className={cn(
          'app-sidebar flex flex-col',
          sidebarCollapsed && 'lg:px-2',
          mobileMenuOpen && 'is-mobile-open'
        )}
        aria-label="Primary navigation"
      >
        <div
          className={cn(
            'flex items-center justify-between gap-2 pb-3.5 mb-3 border-b border-[#20365a]',
            sidebarCollapsed && 'lg:justify-center'
          )}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={frontlineShield}
              alt="Frontline Coins USA"
              className="w-[38px] h-[42px] object-contain shrink-0 drop-shadow-sm"
            />
            <div className={cn('min-w-0', sidebarCollapsed && 'lg:hidden')}>
              <div className="font-head text-[17px] font-semibold text-white leading-tight whitespace-nowrap">
                Frontline Coins USA
              </div>
              <div className="text-[12px] text-[#8fa3c4] leading-tight whitespace-nowrap">
                Admin dashboard
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-[6px] text-[#cfd8e8] hover:text-white hover:bg-navy2 transition-colors text-[20px] leading-none shrink-0"
          >
            ×
          </button>
        </div>

        <nav className="flex flex-col gap-3 flex-1">
          {SIDEBAR_GROUPS.map((group, groupIdx) => (
            <div key={group.label ?? `group-${groupIdx}`} className="flex flex-col gap-1">
              {group.label && (
                <div
                  className={cn(
                    'px-[10px] pt-1 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#7f95b8]',
                    sidebarCollapsed && 'lg:hidden'
                  )}
                >
                  {group.label}
                </div>
              )}
              {group.items.map((item) => {
                const isActive = activeNav === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setActiveNav(item)}
                    aria-current={isActive ? 'page' : undefined}
                    aria-label={item}
                    title={sidebarCollapsed ? item : undefined}
                    className={cn(
                      'relative w-full shrink-0 text-left px-[10px] py-[7.5px] rounded-[6px] text-[14px] font-medium transition-colors flex items-center justify-between gap-2 whitespace-nowrap',
                      sidebarCollapsed && 'lg:justify-center lg:px-0 lg:py-[10px]',
                      isActive
                        ? 'bg-navy3 text-white'
                        : 'text-[#cfd8e8] hover:bg-navy2 hover:text-white'
                    )}
                  >
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <NavIcon module={item} />
                      <span className={cn(sidebarCollapsed && 'lg:hidden')}>
                        {item}
                      </span>
                    </span>

                    {item === 'Quote requests' && (
                      <span
                        className={cn(
                          'bg-gold text-navy text-[11.5px] font-semibold px-[7px] py-[1px] rounded-full leading-tight',
                          sidebarCollapsed &&
                            'lg:absolute lg:top-1 lg:right-1 lg:text-[10px] lg:px-[5px] lg:py-0'
                        )}
                        aria-label={`${openQuotesCount} open quote requests`}
                      >
                        {openQuotesCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div
          className={cn(
            'mt-4 pt-3 border-t border-[#20365a] flex items-center justify-between gap-2 shrink-0',
            sidebarCollapsed && 'lg:justify-center lg:flex-col lg:gap-2'
          )}
        >
          <div
            className="flex items-center gap-2.5 min-w-0"
            title={sidebarCollapsed ? `${currentUser.name} · ${currentUser.role}` : undefined}
          >
            <div className="relative w-8 h-8 rounded-full bg-navy3 border border-gold/70 text-goldlt font-head text-[12.5px] font-bold flex items-center justify-center shrink-0">
              {currentUser.initials}
              <span
                className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#6fd2a0] border-2 border-navy"
                aria-hidden="true"
              />
            </div>
            <div className={cn('min-w-0', sidebarCollapsed && 'lg:hidden')}>
              <div className="text-[13.5px] font-semibold text-white leading-tight truncate">
                {currentUser.name}
              </div>
              <div className="text-[11.5px] text-[#8fa3c4] leading-tight truncate">
                {currentUser.role} · Online
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            aria-label="Sign out"
            title="Sign out"
            className={cn(
              'inline-flex items-center justify-center w-7 h-7 rounded-[6px] text-[#8fa3c4] hover:text-white hover:bg-navy2 transition-colors shrink-0',
              sidebarCollapsed && 'lg:hidden'
            )}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      </aside>
    </>
  );
}
