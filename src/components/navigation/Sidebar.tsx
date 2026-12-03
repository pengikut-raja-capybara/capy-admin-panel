import { useTranslation } from 'react-i18next';
import {
  IoBarChartOutline,
  IoClose,
  IoCubeOutline,
  IoDocumentTextOutline,
  IoFlagOutline,
  IoHomeOutline,
  IoPeopleOutline,
  IoReceiptOutline,
  IoSettingsOutline,
  IoShieldCheckmarkOutline,
} from 'react-icons/io5';
import { NavLink } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { themeConfig } from '@/config/themeConfig';
import { setMobileSidebarOpen } from '@/features/ui/uiSlice';

export function Sidebar() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const isCollapsed = useAppSelector((s) => s.ui.isSidebarCollapsed);
  const isMobileOpen = useAppSelector((s) => s.ui.isMobileSidebarOpen);

  const navItems = [
    { to: '/admin/dashboard', label: t('nav.dashboard'), icon: IoHomeOutline },
    { to: '/admin/users', label: t('nav.users'), icon: IoPeopleOutline },
    { to: '/admin/products', label: t('nav.products'), icon: IoCubeOutline },
    { to: '/admin/sales', label: t('nav.sales'), icon: IoReceiptOutline },
    { to: '/admin/targets', label: t('nav.targets'), icon: IoFlagOutline },
    {
      to: '/admin/activity-logs',
      label: t('nav.activityLogs'),
      icon: IoDocumentTextOutline,
    },
    { to: '/admin/reports', label: t('nav.reports'), icon: IoBarChartOutline },
    {
      to: '/admin/roles',
      label: t('nav.roles'),
      icon: IoShieldCheckmarkOutline,
    },
    { to: '/admin/settings', label: t('nav.settings'), icon: IoSettingsOutline },
  ];

  const renderLinks = (collapsed: boolean) => (
    <nav className="flex-1 px-3 py-4 space-y-1.5">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => dispatch(setMobileSidebarOpen(false))}
            className={({ isActive }) =>
              `group flex items-center rounded-xl text-sm font-semibold transition-all duration-150 ${
                collapsed
                  ? 'h-10 w-10 mx-auto justify-center p-0'
                  : 'gap-3 px-3 py-2.5'
              } ${
                isActive
                  ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-sm shadow-teal-700/20'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-slate-800 hover:text-teal-700 dark:hover:text-teal-300'
              }`
            }
            title={collapsed ? item.label : undefined}
          >
            <Icon className="h-5 w-5 shrink-0 transition-transform duration-150 group-hover:scale-105" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop & Tablet Sidebar */}
      <aside
        className={`hidden md:flex flex-col h-full shrink-0 border-r border-[#d2dbd8] dark:border-slate-800 bg-[#f5f7f6] dark:bg-[#151c2c] transition-all duration-200 overflow-y-auto ${
          isCollapsed ? 'w-16' : 'w-60'
        }`}
      >
        <div
          className={`h-14 flex items-center border-b border-slate-200/80 dark:border-slate-800 ${
            isCollapsed ? 'justify-center px-0' : 'px-4 gap-2.5'
          }`}
        >
          <img
            src="/favicon.svg"
            alt={themeConfig.appName}
            className="h-8 w-8 rounded-lg shadow-sm shrink-0"
          />
          {!isCollapsed && (
            <div className="min-w-0">
              <span className="font-extrabold text-base tracking-tight text-slate-800 dark:text-white block truncate">
                {themeConfig.appName}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400 block">
                Workspace
              </span>
            </div>
          )}
        </div>
        {renderLinks(isCollapsed)}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => dispatch(setMobileSidebarOpen(false))}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] flex flex-col bg-[#f5f7f6] dark:bg-[#151c2c] border-r border-[#d2dbd8] dark:border-slate-800 shadow-2xl">
            <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <img
                  src="/favicon.svg"
                  alt={themeConfig.appName}
                  className="h-8 w-8 rounded-lg shadow-sm shrink-0"
                />
                <span className="font-extrabold text-base text-slate-800 dark:text-white">
                  {themeConfig.appName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => dispatch(setMobileSidebarOpen(false))}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <IoClose className="h-5 w-5" />
              </button>
            </div>
            {renderLinks(false)}
          </aside>
        </div>
      )}
    </>
  );
}
