import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Bell,
  ChevronDown,
  ExternalLink,
  Home,
  LogOut,
  Menu,
  Search,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { dashboardApi } from '@/services/api/dashboard';
import { useAuth } from '@/context/AuthContext';
import { groupIcon } from '@/components/dashboard/icons';
import { media } from '@/utils/media';
import type { DashboardGroup } from '@/types/dashboard';

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function GroupNav({
  groups,
  onNavigate,
  forceOpen = false,
}: {
  groups: DashboardGroup[];
  onNavigate?: () => void;
  forceOpen?: boolean;
}) {
  const location = useLocation();
  const [open, setOpen] = useState<Set<string>>(() => new Set(groups.slice(0, 1).map((g) => g.title)));

  const toggle = (title: string) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });
  };

  return (
    <nav className="dash-nav" aria-label="Dashboard modules">
      {groups.map((group) => {
        const Icon = groupIcon(group.icon);
        const isOpen = forceOpen || open.has(group.title);
        return (
          <div className="dash-nav__group" key={group.title}>
            <button
              type="button"
              className={`dash-nav__group-btn${isOpen ? ' is-open' : ''}`}
              aria-expanded={isOpen}
              onClick={() => toggle(group.title)}
            >
              <span className="dash-nav__group-icon"><Icon size={17} /></span>
              <span className="dash-nav__group-label">{group.title}</span>
              <ChevronDown size={15} className="dash-nav__chevron" />
            </button>
            {isOpen && (
              <ul className="dash-nav__list">
                {group.children.map((child) => {
                  const active = location.pathname === `/dashboard/modules/${child.key}`;
                  return (
                    <li key={`${group.title}-${child.key}-${child.title}`}>
                      <NavLink
                        to={`/dashboard/modules/${child.key}`}
                        state={{ module: child, group: group.title }}
                        className={`dash-nav__link${active ? ' is-active' : ''}`}
                        onClick={onNavigate}
                      >
                        <span>{child.title}</span>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export function DashboardLayout() {
  const { user, logout, status } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');

  const { data } = useQuery({
    queryKey: ['dashboard-modules'],
    queryFn: ({ signal }) => dashboardApi.getModules(signal),
    staleTime: 5 * 60 * 1000,
    enabled: status === 'authenticated',
  });

  const groups = useMemo(() => data?.groups ?? [], [data]);

  const notificationsKey = useMemo(() => {
    const keys = groups.flatMap((group) => group.children.map((child) => child.key));
    if (keys.includes('notifications')) return 'notifications';
    if (keys.includes('my-messages')) return 'my-messages';
    return '';
  }, [groups]);

  const trimmedQuery = query.trim().toLowerCase();

  const filteredGroups = useMemo(() => {
    if (!trimmedQuery) return groups;
    return groups
      .map((group) => ({
        ...group,
        children: group.children.filter(
          (child) =>
            child.title.toLowerCase().includes(trimmedQuery) ||
            group.title.toLowerCase().includes(trimmedQuery),
        ),
      }))
      .filter((group) => group.children.length > 0);
  }, [groups, trimmedQuery]);

  const searchMatches = useMemo(() => {
    if (!trimmedQuery) return [];
    return groups
      .flatMap((group) => group.children.map((child) => ({ ...child, group: group.title })))
      .filter((child) => child.title.toLowerCase().includes(trimmedQuery))
      .slice(0, 6);
  }, [groups, trimmedQuery]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const close = () => setMobileOpen(false);

  return (
    <div className="dash">
      <aside className={`dash-sidebar${mobileOpen ? ' is-open' : ''}`}>
        <div className="dash-sidebar__head">
          <Link to="/dashboard" className="dash-brand" onClick={close}>
            <img src={media('images/school-logo-clean.png')} alt="ISNM" width={40} height={40} onError={(e)=>{(e.currentTarget as HTMLImageElement).style.display="none";}} />
            <span className="dash-brand__text">
              <strong>ISNM</strong>
              <small>Management Suite</small>
            </span>
          </Link>
          <button type="button" className="dash-sidebar__close" aria-label="Close menu" onClick={close}>
            <X size={20} />
          </button>
        </div>

        <div className="dash-sidebar__role">
          <span className="dash-sidebar__role-badge"><Sparkles size={14} /></span>
          <div>
            <strong>{data?.roleTitle || user?.role || 'Portal'}</strong>
            <small>{user?.full_name || 'Signed in'}</small>
          </div>
        </div>

        <div className="dash-sidebar__scroll">
          <Link to="/dashboard" className="dash-nav__home" onClick={close}>
            <Home size={17} /> <span>Overview</span>
          </Link>
          {groups.length === 0 ? (
            <p className="dash-nav__loading">Loading modules...</p>
          ) : filteredGroups.length === 0 ? (
            <p className="dash-nav__empty">No modules match “{query.trim()}”.</p>
          ) : (
            <GroupNav groups={filteredGroups} onNavigate={close} forceOpen={Boolean(trimmedQuery)} />
          )}
        </div>

        <div className="dash-sidebar__foot">
          <Link to="/install" className="dash-sidebar__weblink" onClick={close}>
            <Smartphone size={15} /> Install app
          </Link>
          <Link to="/" className="dash-sidebar__weblink">
            <ExternalLink size={15} /> View public website
          </Link>
        </div>
      </aside>

      {mobileOpen && <button type="button" className="dash-scrim" aria-label="Close menu" onClick={close} />}

      <div className="dash-main">
        <header className="dash-topbar">
          <button
            type="button"
            className="dash-topbar__menu"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={22} />
          </button>

          <div className="dash-search">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search modules..."
              aria-label="Search modules"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query ? (
              <button
                type="button"
                className="dash-search__clear"
                aria-label="Clear search"
                onClick={() => setQuery('')}
              >
                <X size={14} />
              </button>
            ) : null}
            {trimmedQuery && searchMatches.length > 0 ? (
              <ul className="dash-search__results">
                {searchMatches.map((child) => (
                  <li key={`${child.group}-${child.key}`}>
                    <Link
                      to={`/dashboard/modules/${child.key}`}
                      state={{ module: child, group: child.group }}
                      onClick={() => {
                        setQuery('');
                        close();
                      }}
                    >
                      <span>{child.title}</span>
                      <small>{child.group}</small>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="dash-topbar__actions">
            <Link
              to={notificationsKey ? `/dashboard/modules/${notificationsKey}` : '/dashboard'}
              className="dash-icon-btn"
              aria-label="Notifications"
            >
              <Bell size={19} />
            </Link>

            <div className={`dash-user${menuOpen ? ' is-open' : ''}`}>
              <button
                type="button"
                className="dash-user__btn"
                aria-haspopup="true"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
              >
                <span className="dash-user__avatar">{initials(user?.full_name || 'IS')}</span>
                <span className="dash-user__meta">
                  <strong>{user?.full_name || 'Account'}</strong>
                  <small>{user?.role || ''}</small>
                </span>
                <ChevronDown size={15} />
              </button>
              {menuOpen && (
                <div className="dash-user__menu" role="menu">
                  <Link to="/dashboard" role="menuitem" onClick={() => setMenuOpen(false)}>
                    <Home size={15} /> Dashboard
                  </Link>
                  <button type="button" role="menuitem" onClick={handleLogout}>
                    <LogOut size={15} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="dash-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
