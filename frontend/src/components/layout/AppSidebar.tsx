'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BellRing,
  Bot,
  BrainCircuit,
  Cable,
  ChevronLeft,
  FileText,
  Home,
  LogOut,
  Menu,
  MessageSquareText,
  PanelLeft,
  PanelLeftClose,
  Repeat2,
  Scale,
  Settings,
  Target,
  TrendingUp,
  Users,
  type LucideIcon,
} from 'lucide-react';
import {
  APP_NAV_FOOTER,
  APP_NAV_MAIN,
  isNavActive,
  type NavItem,
} from '../../config/app-nav';
import { cn } from '../../lib/utils';
import { clearAuthSession } from '@/lib/auth-session';
import { useSidebar } from './sidebar-context';
import { ReviewAILogo } from '../brand/ReviewAILogo';

const ADMIN_AVATAR =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAWGpOefAe07FXA561yE-vHHEaZSyN6SMkAYaQt-cdiPqha6BikzS2aiz0G0KdVEG51BKHDuRLgzYJg9oG-bPQfD_pYERpNKmfQx6WxSkgAzUC3Fw_7acezppttenTfZpI7BBzNmNDL0D_blGpy4zItL0G-47m2YHoyLv4CeRrPdIe109IbHI1prM0ctN2J_VJxtW_KfCCBw7sgTbX7uwf-Vc6L0o2TB9ds8d_FcrW_sVrCsHX-7thslAyLHb05LgCMaf-CY5_OP4c';

const collapsedItemClass =
  'w-10 h-10 mx-auto justify-center p-0 shrink-0';

const expandedItemClass = 'w-full pl-[15px] pr-3 gap-3 py-2.5';

const navIcons: Record<string, LucideIcon> = {
  dashboard: Home,
  reviews: MessageSquareText,
  'ai-analysis': BrainCircuit,
  'ai-assistant': Bot,
  'recurring-issues': Repeat2,
  trends: TrendingUp,
  competitor: Scale,
  priorities: Target,
  alerts: BellRing,
  integrations: Cable,
  users: Users,
  reports: FileText,
  settings: Settings,
};

function NavIcon({ item, className }: { item: NavItem; className?: string }) {
  const Icon = navIcons[item.id] ?? FileText;
  return <Icon className={cn('h-5 w-5 shrink-0', className)} aria-hidden />;
}

function SettingsNavItem({
  item,
  isExpanded,
  variant,
}: {
  item: NavItem;
  isExpanded: boolean;
  variant: 'stacked' | 'inline';
}) {
  const pathname = usePathname();
  const { setMobileOpen } = useSidebar();
  const active = isNavActive(item, pathname);

  if (variant === 'inline') {
    return (
      <Link
        href={item.route}
        title={item.label}
        onClick={() => setMobileOpen(false)}
        className={cn(
          'w-8 h-8 shrink-0 flex items-center justify-center rounded-lg transition-all duration-200',
          active
            ? 'bg-foreground/[0.06] text-foreground'
            : 'text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]',
        )}
      >
        <NavIcon item={item} className="h-4 w-4" />
      </Link>
    );
  }

  return <NavLink item={item} isExpanded={isExpanded} />;
}

function NavLink({
  item,
  isExpanded,
}: {
  item: NavItem;
  isExpanded: boolean;
}) {
  const pathname = usePathname();
  const { setMobileOpen } = useSidebar();
  const active = isNavActive(item, pathname);

  return (
    <Link
      href={item.route}
      title={!isExpanded ? item.label : undefined}
      onClick={() => setMobileOpen(false)}
      className={cn(
        'flex items-center rounded-xl text-sm transition-all duration-200',
        isExpanded ? expandedItemClass : collapsedItemClass,
        active
          ? 'bg-foreground/[0.06] text-foreground font-medium'
          : 'text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]',
      )}
    >
      <NavIcon item={item} />
      <span
        className={cn(
          'transition-all duration-300 whitespace-nowrap overflow-hidden',
          isExpanded ? 'opacity-100 w-auto' : 'opacity-0 w-0 hidden',
        )}
      >
        {item.label}
      </span>
    </Link>
  );
}

function SidebarHeader({
  isExpanded,
  collapsed,
  onToggle,
  onNavigate,
}: {
  isExpanded: boolean;
  collapsed: boolean;
  onToggle: () => void;
  onNavigate: () => void;
}) {
  const [logoHovered, setLogoHovered] = useState(false);

  const toggleBtnClass = cn(
    'hidden lg:flex w-8 h-8 shrink-0 items-center justify-center rounded-lg border-0 outline-none',
    'text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]',
    'transition-all duration-200 focus-visible:ring-2 focus-visible:ring-foreground/15',
  );

  // Thu gọn: logo "R", hover hiện icon ghim
  if (collapsed && !isExpanded) {
    return (
      <div
        className="border-b border-sidebar-border/30 py-5 flex justify-center"
        onMouseEnter={() => setLogoHovered(true)}
        onMouseLeave={() => setLogoHovered(false)}
      >
        <button
          type="button"
          onClick={onToggle}
          className={cn(
            'w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-200',
            'border-0 outline-none focus-visible:ring-2 focus-visible:ring-foreground/15',
            logoHovered
              ? 'bg-foreground/[0.06] text-foreground'
              : 'bg-transparent',
          )}
          title="Ghim menu"
          aria-label="Ghim menu"
        >
          {logoHovered ? (
            <PanelLeft className="w-[18px] h-[18px]" />
          ) : (
            <ReviewAILogo variant="icon" size="md" label="ReviewAI" />
          )}
        </button>
      </div>
    );
  }

  // Mở rộng (ghim hoặc hover): tiêu đề + icon ghim/thu gọn
  return (
    <div
      className={cn(
        'border-b border-sidebar-border/30 transition-all duration-300 py-5',
        isExpanded ? 'px-5' : 'px-0 flex justify-center',
      )}
    >
      <div className="flex items-center justify-between gap-2 min-h-12">
        <Link
          href="/"
          className="min-w-0 flex-1 flex items-center py-0.5"
          onClick={onNavigate}
        >
          <ReviewAILogo
            variant="full-light"
            size="sidebar"
            label="ReviewAI — Trang chủ"
          />
        </Link>

        <button
          type="button"
          onClick={onToggle}
          className={toggleBtnClass}
          title={collapsed ? 'Ghim menu' : 'Thu gọn menu'}
          aria-label={collapsed ? 'Ghim menu' : 'Thu gọn menu'}
        >
          {collapsed ? (
            <PanelLeft className="w-4 h-4" />
          ) : (
            <PanelLeftClose className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
}

export function AppSidebar() {
  const { collapsed, setCollapsed, mobileOpen, setMobileOpen } = useSidebar();
  const [isHovered, setIsHovered] = useState(false);
  const router = useRouter();

  const isExpanded = !collapsed || isHovered;

  const handleLogout = () => {
    clearAuthSession();
    setMobileOpen(false);
    router.push('/login');
  };

  const handleToggleCollapse = () => {
    setCollapsed(!collapsed);
    setIsHovered(false);
  };

  return (
    <>
      {/* Desktop layout spacer */}
      <div
        className={cn(
          'hidden lg:block shrink-0 transition-all duration-300 ease-out',
          collapsed ? 'w-16' : 'w-[260px]',
        )}
      />

      {/* Mobile menu button */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className={cn(
          'lg:hidden fixed top-5 left-5 z-50 p-2.5 rounded-xl',
          'bg-card shadow-lg shadow-foreground/[0.08]',
          'transition-opacity duration-200',
          mobileOpen && 'opacity-0 pointer-events-none',
        )}
        aria-label="Mở menu"
      >
        <Menu className="w-5 h-5 text-foreground" />
      </button>

      {/* Mobile overlay */}
      <div
        className={cn(
          'lg:hidden fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 transition-all duration-300',
          mobileOpen ? 'opacity-100' : 'opacity-0 pointer-events-none',
        )}
        onClick={() => setMobileOpen(false)}
        aria-hidden
      />

      {/* Sidebar */}
      <aside
        onMouseEnter={() => collapsed && setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={cn(
          'fixed left-0 top-0 h-full bg-sidebar flex flex-col transition-all duration-300 ease-out',
          'shadow-xl shadow-foreground/[0.03] border-r border-sidebar-border/30',
          collapsed && isHovered ? 'z-50 shadow-2xl' : 'z-40',
          mobileOpen && 'z-50',
          collapsed
            ? isHovered
              ? 'w-[260px]'
              : 'w-16'
            : 'w-[260px]',
          mobileOpen ? 'translate-x-0 !w-[280px]' : '-translate-x-full lg:translate-x-0',
        )}
      >
        <div className="flex flex-col h-full overflow-hidden">
          <SidebarHeader
            isExpanded={isExpanded}
            collapsed={collapsed}
            onToggle={handleToggleCollapse}
            onNavigate={() => setMobileOpen(false)}
          />

          {/* Navigation */}
          <nav
            className={cn(
              'flex-1 overflow-y-auto py-4 scrollbar-thin',
              isExpanded ? 'px-2' : 'px-0',
            )}
          >
            <div className="space-y-1">
              {APP_NAV_MAIN.map((item) => (
                <NavLink key={item.id} item={item} isExpanded={isExpanded} />
              ))}
            </div>
          </nav>

          {/* Footer */}
          <div
            className={cn(
              'mt-auto border-t border-sidebar-border/30 py-3 flex flex-col gap-1',
              isExpanded ? 'px-2' : 'px-0',
            )}
          >
            {!isExpanded &&
              APP_NAV_FOOTER.map((item) => (
                <SettingsNavItem
                  key={item.id}
                  item={item}
                  isExpanded={isExpanded}
                  variant="stacked"
                />
              ))}

            <div
              className={cn(
                'flex items-center rounded-xl transition-colors mt-1',
                isExpanded ? 'w-full pl-1.5 pr-2.5 gap-3 py-1.5' : collapsedItemClass,
              )}
            >
              <img
                alt="Quản trị viên"
                className="w-8 h-8 rounded-full bg-primary-fixed object-cover shrink-0"
                src={ADMIN_AVATAR}
              />
              <div
                className={cn(
                  'min-w-0 flex-1 transition-all duration-300 overflow-hidden',
                  isExpanded ? 'opacity-100 w-auto' : 'opacity-0 w-0 hidden',
                )}
              >
                <p className="font-label-md text-sidebar-foreground font-bold truncate">Quản trị viên</p>
                <p className="text-[10px] text-primary-fixed-dim">Gói cao cấp</p>
              </div>
              {isExpanded &&
                APP_NAV_FOOTER.map((item) => (
                  <SettingsNavItem
                    key={item.id}
                    item={item}
                    isExpanded={isExpanded}
                    variant="inline"
                  />
                ))}
            </div>

            <button
              type="button"
              title={!isExpanded ? 'Đăng xuất' : undefined}
              onClick={handleLogout}
              className={cn(
                'flex items-center rounded-xl text-sm transition-all duration-200 w-full',
                'text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]',
                isExpanded ? expandedItemClass : collapsedItemClass,
              )}
            >
              <LogOut className="h-5 w-5 shrink-0" aria-hidden />
              <span
                className={cn(
                  'transition-all duration-300 whitespace-nowrap overflow-hidden',
                  isExpanded ? 'opacity-100 w-auto' : 'opacity-0 w-0 hidden',
                )}
              >
                Đăng xuất
              </span>
            </button>
          </div>

          {/* Mobile close */}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden absolute top-5 right-4 p-2 rounded-lg hover:bg-foreground/[0.04] transition-colors border-0 outline-none"
            aria-label="Đóng menu"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>
      </aside>
    </>
  );
}
