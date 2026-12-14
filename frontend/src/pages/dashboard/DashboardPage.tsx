import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Building2,
  CalendarClock,
  Command,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { dashboardApi } from '@/services/api/dashboard';
import { useAuth } from '@/context/AuthContext';
import { groupIcon, statIcon } from '@/components/dashboard/icons';
import type { DashboardGroup, DashboardOverview } from '@/types/dashboard';
import DashboardAnalyticsPanel from '@/components/dashboard/DashboardAnalyticsPanel';

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatDate(value: string): string {
  if (!value) return '';
  const date = new Date(value.replace(' ', 'T'));
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

function StatSkeleton() {
  return <div className="dash-skeleton dash-skeleton--stat" />;
}

function OverviewLoading() {
  return (
    <div className="dash-overview">
      <div className="dash-skeleton dash-skeleton--hero" />
      <div className="dash-stat-grid">
        {Array.from({ length: 4 }).map((_, i) => <StatSkeleton key={i} />)}
      </div>
    </div>
  );
}

function ModulesGrid({ groups }: { groups: DashboardGroup[] }) {
  return (
    <div className="dash-groups">
      {groups.map((group) => {
        const Icon = groupIcon(group.icon);
        return (
          <section className="dash-group" key={group.title}>
            <div className="dash-group__head">
              <span className="dash-group__icon"><Icon size={18} /></span>
              <h3>{group.title}</h3>
              <span className="dash-group__count">{group.children.length}</span>
            </div>
            <div className="dash-modules">
              {group.children.map((child) => (
                <Link
                  key={`${group.title}-${child.key}-${child.title}`}
                  to={`/dashboard/modules/${child.key}`}
                  state={{ module: child, group: group.title }}
                  className="dash-module"
                >
                  <span>{child.title}</span>
                  <ArrowRight size={15} className="dash-module__arrow" />
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function OverviewBody({ data, range, from, to, onRangeChange, onCustomApply, onRefresh, refreshing }: {
  data: DashboardOverview;
  range: string;
  from: string;
  to: string;
  onRangeChange: (r: string) => void;
  onCustomApply: (f: string, t: string) => void;
  onRefresh: () => void;
  refreshing: boolean;
}) {
  const maxValue = Math.max(1, ...data.chart.values);
  const totalModules = data.groups.reduce((sum, group) => sum + group.children.length, 0);
  const quickLinks = data.groups
    .flatMap((group) => group.children.map((child) => ({ ...child, group: group.title, icon: group.icon })))
    .slice(0, 6);

  return (
    <div className="dash-overview">
      <section className="dash-hero">
        <div className="dash-hero__content">
          <p className="dash-hero__eyebrow">{data.roleTitle}</p>
          <h1 className="dash-hero__title">
            {greeting()}, {data.user.full_name?.split(' ')[0] || 'there'}.
          </h1>
          <p className="dash-hero__sub">
            {data.workspace?.description
              || 'Welcome to your ISNM management workspace. Everything you have access to is organised by module below.'}
          </p>
          <div className="dash-meta-row">
            {data.workspace?.label ? <span><Building2 size={14} /> {data.workspace.label}</span> : null}
            {data.user.email ? <span><Mail size={14} /> {data.user.email}</span> : null}
            {data.user.department ? <span><Building2 size={14} /> {data.user.department}</span> : null}
          </div>
        </div>
        <div className="dash-hero__badge">
          <span>{totalModules}</span>
          <small>modules available</small>
        </div>
      </section>

      {data.stats.length > 0 && (
        <div className="dash-stat-grid">
          {data.stats.map((stat) => {
            const Icon = statIcon(stat.icon);
            const tone = stat.tone && stat.tone !== 'warning' ? stat.tone : 'navy';
            return (
              <article className={`dash-stat dash-stat--${tone}`} key={stat.label}>
                <span className="dash-stat__icon"><Icon size={20} /></span>
                <div className="dash-stat__body">
                  <span className="dash-stat__value">{stat.value}</span>
                  <span className="dash-stat__label">{stat.label}</span>
                  {stat.hint && <span className="dash-stat__hint">{stat.hint}</span>}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <DashboardAnalyticsPanel
        analytics={data.analytics}
        loading={refreshing}
        range={range}
        from={from}
        to={to}
        onRangeChange={onRangeChange}
        onCustomApply={onCustomApply}
        onRefresh={onRefresh}
      />

      <section className="dash-command">
        <div className="dash-command__card">
          <h2 className="dash-command__title"><Command size={17} /> Quick actions</h2>
          <p className="dash-command__sub">Your role gives you direct access to these tools. Tap a module to open it.</p>
          {quickLinks.length === 0 ? (
            <p className="dash-empty">No modules have been assigned to your role yet.</p>
          ) : (
            <div className="dash-quick-actions">
              {quickLinks.map((child, index) => {
                const QuickIcon = groupIcon(child.icon);
                return (
                  <Link
                    key={`${child.group}-${child.key}-${child.title}`}
                    to={`/dashboard/modules/${child.key}`}
                    state={{ module: child, group: child.group }}
                    className={`dash-quick${index === 0 ? ' dash-quick--accent' : ''}`}
                  >
                    <QuickIcon size={16} />
                    <span>{child.title}</span>
                    <ArrowUpRight size={14} style={{ marginLeft: 'auto' }} />
                  </Link>
                );
              })}
            </div>
          )}
        </div>
        <div className="dash-command__card">
          <h2 className="dash-command__title"><ShieldCheck size={17} /> Your access</h2>
          <p className="dash-command__sub">Signed in with a verified campus account. Access is scoped to your role.</p>
          <span className="dash-rolechip"><Sparkles size={12} /> {data.roleTitle || data.user.role}</span>
          <div className="dash-meta-row">
            <span><Command size={14} /> {totalModules} modules</span>
            <span><ArrowRight size={14} /> {data.groups.length} groups</span>
            {data.isStudent ? <span>Student portal</span> : <span>Staff workspace</span>}
          </div>
        </div>
      </section>

      <div className="dash-panels">
        <section className="dash-panel dash-panel--chart">
          <header className="dash-panel__head">
            <h2>Enrolment by Programme</h2>
            <span className="dash-panel__tag">Live</span>
          </header>
          {data.chart.values.length === 0 ? (
            <p className="dash-empty">No enrolment data to display yet.</p>
          ) : (
            <div className="dash-bars">
              {data.chart.labels.map((label, index) => (
                <div className="dash-bar" key={`${label}-${index}`}>
                  <span className="dash-bar__label" title={label}>{label}</span>
                  <div className="dash-bar__track">
                    <span className="dash-bar__fill" style={{ width: `${Math.max(4, (data.chart.values[index] / maxValue) * 100)}%` }} />
                  </div>
                  <span className="dash-bar__value">{data.chart.values[index]}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dash-panel dash-panel--feed">
          <header className="dash-panel__head">
            <h2><Bell size={17} /> Announcements</h2>
          </header>
          {data.announcements.length === 0 ? (
            <p className="dash-empty">No announcements right now.</p>
          ) : (
            <ul className="dash-feed">
              {data.announcements.map((item) => (
                <li key={item.id} className="dash-feed__item">
                  <span className="dash-feed__dot" />
                  <div>
                    <p className="dash-feed__title">{item.title}</p>
                    {item.body && <p className="dash-feed__body">{item.body}</p>}
                    <span className="dash-feed__date"><CalendarClock size={13} /> {formatDate(item.publishedAt)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {data.activity.length > 0 && (
        <section className="dash-panel">
          <header className="dash-panel__head">
            <h2>Recent Activity</h2>
            {data.notifications > 0 && <span className="dash-panel__tag">{data.notifications} unread</span>}
          </header>
          <ul className="dash-activity">
            {data.activity.map((item, index) => (
              <li key={index} className={`dash-activity__item${item.read ? '' : ' is-unread'}`}>
                <div>
                  <p className="dash-activity__title">{item.title}</p>
                  {item.body && <p className="dash-activity__body">{item.body}</p>}
                </div>
                <span className="dash-activity__date">{formatDate(item.date)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="dash-panel dash-panel--modules">
        <header className="dash-panel__head">
          <h2>Your Modules</h2>
          <span className="dash-panel__note">Specific to your role</span>
        </header>
        <ModulesGrid groups={data.groups} />
      </section>
    </div>
  );
}

export default function DashboardPage() {
  const { status } = useAuth();
  const [range, setRange] = useState('30d');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const params = useMemo(() => ({ range, from: range === 'custom' ? from : undefined, to: range === 'custom' ? to : undefined }), [range, from, to]);

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: ['dashboard-overview', params],
    queryFn: ({ signal }) => dashboardApi.getOverview(params, signal),
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
    enabled: status === 'authenticated',
    retry: (count, err) => {
      const s = err instanceof Error && 'status' in err ? Number((err as { status?: number }).status) : 0;
      if (s === 401 || s === 403) return false;
      return count < 2;
    },
  });

  if (isLoading && !data) return <OverviewLoading />;

  if (isError && !data) {
    return (
      <div className="dash-state">
        <AlertCircle size={40} />
        <h2>We couldn't load your dashboard</h2>
        <p>{error instanceof Error ? error.message : 'Please try again.'}</p>
        <button type="button" className="dash-btn dash-btn--gold" onClick={() => refetch()}>
          <RefreshCw size={16} /> Try again
        </button>
      </div>
    );
  }

  if (!data) return null;

  return (
    <OverviewBody
      data={data}
      range={range}
      from={from}
      to={to}
      onRangeChange={(r) => setRange(r)}
      onCustomApply={(f,t) => { setFrom(f); setTo(t); setRange('custom'); }}
      onRefresh={() => refetch()}
      refreshing={isFetching}
    />
  );
}
