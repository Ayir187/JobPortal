import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Menu,
  X,
  LogOut,
  Home,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import DemoBanner from './DemoBanner';
import WarmAmbientBackdrop from './WarmAmbientBackdrop';

/**
 * Shared Collapsible Sidebar + Independently Scrollable Main Workspace Shell
 * Used across both Job Seeker Dashboard & Recruiter Dashboard.
 */
export default function DashboardShell({
  portalLabel,
  userDisplayName,
  userRoleLabel,
  navItems,
  activeTab,
  onSelectTab,
  unreadNotificationsCount = 0,
  onLogout,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const workspaceRef = useRef(null);

  const initials = (userDisplayName || 'JP')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'JP';

  const renderSidebarContent = (collapsed = false, isMobile = false) => (
    <div
      className={`flex h-full flex-col justify-between bg-[#EDE2D6]/65 py-5 transition-all duration-300 ${
        collapsed ? 'px-2.5' : 'px-4'
      }`}
    >
      <div>
        {/* Brand & Collapse Toggle */}
        <div
          className={`mb-6 flex items-center ${
            collapsed ? 'justify-center px-0' : 'justify-between px-2'
          }`}
        >
          {!collapsed && (
            <Link to="/" className="group flex items-baseline gap-1.5 overflow-hidden">
              <span className="font-editorial text-2xl font-bold tracking-tight text-[#41261E]">
                JobPortal<span className="text-[#926142]">.</span>
              </span>
              <span className="rounded-md bg-[#FFFDF9] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#926142] ring-1 ring-[#E4D5C7]">
                {portalLabel}
              </span>
            </Link>
          )}

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1.5 text-[#59483E] md:hidden"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden md:flex items-center justify-center rounded-lg border border-[#E4D5C7] bg-[#FFFDF9] p-1.5 text-[#926142] transition hover:border-[#BE8352]"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1" aria-label={`${portalLabel} navigation`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const hasNotifBadge =
              item.id === 'notifications' && unreadNotificationsCount > 0;
            const hasCountBadge = item.badge > 0 && item.id !== 'notifications';

            return (
              <button
                key={item.id}
                type="button"
                title={collapsed ? item.label : undefined}
                aria-label={item.label}
                onClick={() => {
                  onSelectTab(item.id);
                  setMobileOpen(false);
                }}
                className={`relative flex w-full items-center rounded-xl py-2.5 text-left text-sm font-medium transition-all duration-200 ${
                  collapsed ? 'justify-center px-2' : 'justify-between px-3'
                } ${
                  isActive
                    ? 'bg-[#926142] text-[#FFFDF9] shadow-sm shadow-[#926142]/20'
                    : 'text-[#59483E] hover:bg-[#FFFDF9]/85 hover:text-[#41261E]'
                }`}
              >
                <span className={`flex items-center ${collapsed ? '' : 'gap-2.5'}`}>
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#FFFDF9]' : 'text-[#926142]'
                    }`}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>

                {collapsed && (hasNotifBadge || hasCountBadge) && (
                  <span
                    className={`absolute right-2 top-2 h-2 w-2 rounded-full ${
                      isActive ? 'bg-[#FFFDF9]' : 'bg-[#BE8352]'
                    }`}
                  />
                )}

                {!collapsed && hasNotifBadge && (
                  <span
                    className={`badge-pill rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      isActive
                        ? 'bg-[#FFFDF9] text-[#926142]'
                        : 'bg-[#BE8352] text-[#FFFDF9]'
                    }`}
                  >
                    {unreadNotificationsCount}
                  </span>
                )}
                {!collapsed && hasCountBadge && (
                  <span
                    className={`badge-pill rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      isActive
                        ? 'bg-[#FFFDF9]/25 text-[#FFFDF9]'
                        : 'bg-[#FFFDF9] text-[#926142] ring-1 ring-[#E4D5C7]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom User & Quick Exit */}
      <div className="mt-6 space-y-2 border-t border-[#E4D5C7] pt-4">
        {collapsed ? (
          <div
            title={`${userDisplayName}${userRoleLabel ? ` • ${userRoleLabel}` : ''}`}
            className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] font-editorial text-sm font-bold text-[#926142]"
          >
            {initials}
          </div>
        ) : (
          <div className="rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-[#41261E]">
              {userDisplayName}
            </p>
            <p className="truncate text-xs text-[#88766A]">{userRoleLabel}</p>
          </div>
        )}

        <div
          className={`flex items-center gap-2 ${
            collapsed ? 'flex-col' : ''
          }`}
        >
          <Link
            to="/"
            title="Home"
            aria-label="Home"
            className={`warm-btn flex items-center justify-center gap-1.5 rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] py-2 text-xs font-medium text-[#926142] ${
              collapsed ? 'w-full px-2' : 'flex-1 px-3'
            }`}
          >
            <Home className="h-3.5 w-3.5 text-[#926142]" />
            {!collapsed && <span>Home</span>}
          </Link>
          <button
            type="button"
            title="Sign Out"
            aria-label="Sign Out"
            onClick={onLogout}
            className={`flex items-center justify-center gap-1.5 rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] py-2 text-xs font-medium text-[#926142] ${
              collapsed ? 'w-full px-2' : 'flex-1 px-3'
            }`}
          >
            <LogOut className="h-3.5 w-3.5" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </div>
    </div>
  );

  const activeNav = navItems.find((n) => n.id === activeTab);

  return (
    <div className="min-h-screen bg-[#F7F1E9] md:flex md:h-screen md:overflow-hidden">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-[#E4D5C7] bg-[#FFFDF9] transition-[width] duration-300 ease-out md:block md:h-screen md:overflow-y-auto ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {renderSidebarContent(sidebarCollapsed, false)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[#41261E]/30 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-68 max-w-[85vw] border-r border-[#E4D5C7] bg-[#FFFDF9] shadow-xl">
            {renderSidebarContent(false, true)}
          </aside>
        </div>
      )}

      {/* Independently Scrollable Main Workspace with Shared Warm Ambient Backdrop */}
      <div
        ref={workspaceRef}
        className="relative flex flex-1 flex-col overflow-x-hidden md:h-screen md:overflow-y-auto"
      >
        <WarmAmbientBackdrop variant="dashboard" hostRef={workspaceRef} />

        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-20 border-b border-[#E4D5C7] bg-[#F7F1E9]/90 px-4 py-3.5 backdrop-blur-md sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] p-2 text-[#41261E] md:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="font-editorial text-xl font-semibold text-[#41261E] sm:text-2xl">
                  {activeNav?.label || 'Workspace'}
                </h1>
                {activeNav?.subtitle && (
                  <p className="text-xs text-[#88766A] sm:text-sm">{activeNav.subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <DemoBanner compact />
            </div>
          </div>
        </header>

        {/* Main Content with Smooth Fade + Subtle Vertical Slide Tab Transitions */}
        <main className="relative z-10 flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-6xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
