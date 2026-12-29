'use client';

import React from 'react';
import {
  LayoutDashboard,
  Music,
  Bell,
  Building2,
  ChevronRight,
  Image as ImageIcon,
  Users,
  HandHeart,
  MessageSquareQuote,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

export type NavTab =
  | 'dashboard'
  | 'songs'
  | 'notifications'
  | 'prayer_requests'
  | 'feedback'
  | 'banners'
  | 'users'
  | 'about';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  songsCount?: number;
  notificationsCount?: number;
  prayerRequestsCount?: number;
  feedbackCount?: number;
  bannersCount?: number;
  usersCount?: number;
}

export default function Sidebar({
  activeTab,
  onSelectTab,
  isCollapsed = false,
  onToggleCollapse,
  songsCount = 0,
  notificationsCount = 0,
  prayerRequestsCount = 0,
  feedbackCount = 0,
  bannersCount = 0,
  usersCount = 0,
}: SidebarProps) {
  const navItems = [
    {
      id: 'dashboard' as NavTab,
      label: 'Dashboard',
      icon: LayoutDashboard,
      description: 'Overview & metrics',
    },
    {
      id: 'songs' as NavTab,
      label: 'Songs Management',
      icon: Music,
      badge: songsCount > 0 ? songsCount : undefined,
      description: 'Lyrics, verses & details',
    },
    {
      id: 'prayer_requests' as NavTab,
      label: 'Prayer Requests',
      icon: HandHeart,
      badge: prayerRequestsCount > 0 ? prayerRequestsCount : undefined,
      description: 'Intercessions & voice notes',
    },
    {
      id: 'feedback' as NavTab,
      label: 'Feedback',
      icon: MessageSquareQuote,
      badge: feedbackCount > 0 ? feedbackCount : undefined,
      description: 'Questions & responses',
    },
    {
      id: 'notifications' as NavTab,
      label: 'Notifications',
      icon: Bell,
      badge: notificationsCount > 0 ? notificationsCount : undefined,
      description: 'Worship links & alerts',
    },
    {
      id: 'banners' as NavTab,
      label: 'Banner Image',
      icon: ImageIcon,
      badge: bannersCount > 0 ? bannersCount : undefined,
      description: 'Announcements & banners',
    },
    {
      id: 'users' as NavTab,
      label: 'Admin Users',
      icon: Users,
      badge: usersCount > 0 ? usersCount : undefined,
      description: 'Account access & roles',
    },
    {
      id: 'about' as NavTab,
      label: 'About Church',
      icon: Building2,
      description: 'Ministry & contact info',
    },
  ];

  return (
    <aside
      className={`hidden md:flex flex-col shrink-0 h-full overflow-y-auto overflow-x-hidden border-r border-sky-100/90 bg-white/70 backdrop-blur-md transition-[width,padding] duration-300 ease-in-out ${
        isCollapsed ? 'w-[76px] p-3' : 'w-64 lg:w-72 p-4'
      }`}
    >
      {/* Navigation Group */}
      <div className="space-y-1.5 flex-1">
        <div
          className={`flex items-center mb-1 ${
            isCollapsed ? 'justify-center py-1' : 'justify-between px-3 py-2'
          }`}
        >
          {!isCollapsed && (
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">
              Admin Menu
            </span>
          )}
          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!isCollapsed}
              className={`rounded-lg text-slate-500 hover:text-sky-700 hover:bg-sky-50 border border-transparent hover:border-sky-100 transition-colors cursor-pointer ${
                isCollapsed
                  ? 'w-10 h-10 flex items-center justify-center bg-slate-50/80 border-slate-200/70'
                  : 'p-1.5'
              }`}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              title={
                isCollapsed
                  ? item.badge !== undefined
                    ? `${item.label} (${item.badge})`
                    : item.label
                  : undefined
              }
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              className={`relative w-full flex items-center rounded-xl text-sm font-medium transition-all group cursor-pointer ${
                isCollapsed ? 'justify-center p-2.5' : 'justify-between px-3.5 py-3'
              } ${
                isActive
                  ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md shadow-sky-500/25'
                  : 'text-slate-600 hover:text-sky-700 hover:bg-sky-50/80'
              }`}
            >
              <div className={`flex items-center min-w-0 ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
                <div
                  className={`relative p-2 rounded-lg transition-colors shrink-0 ${
                    isActive
                      ? 'bg-white/20 text-white shadow-inner'
                      : 'bg-slate-100 text-slate-500 group-hover:bg-sky-100 group-hover:text-sky-600'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {isCollapsed && item.badge !== undefined && (
                    <span
                      className={`absolute -top-1.5 -right-1.5 min-w-[16px] px-1 py-px rounded-full text-[9px] font-bold leading-tight text-center border border-white shadow-xs ${
                        isActive ? 'bg-lime-400 text-slate-950' : 'bg-sky-600 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
                {!isCollapsed && (
                  <div className="text-left truncate">
                    <div className={`leading-snug truncate font-semibold ${isActive ? 'text-white' : 'text-slate-800'}`}>
                      {item.label}
                    </div>
                    <div className={`text-[11px] truncate ${isActive ? 'text-sky-100' : 'text-slate-400'}`}>
                      {item.description}
                    </div>
                  </div>
                )}
              </div>

              {!isCollapsed && (
                <div className="flex items-center gap-1.5 shrink-0 ml-2">
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isActive
                          ? 'bg-lime-400 text-slate-950 shadow-sm'
                          : 'bg-sky-100 text-sky-700 group-hover:bg-sky-200'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {isActive && <ChevronRight className="w-4 h-4 text-white" />}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
