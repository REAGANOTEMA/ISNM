import { useQuery } from '@tanstack/react-query';
import { Link, useLocation, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ExternalLink, RefreshCw } from 'lucide-react';
import { dashboardApi } from '@/services/api/dashboard';
import { useAuth } from '@/context/AuthContext';
import type { DashboardModule, ModuleDetail } from '@/types/dashboard';
import { phpUrl } from '@/utils/media';
import BursarWorkspace, { isBursarModule } from './bursar/BursarWorkspace';
import RegistrarWorkspace, { isRegistrarModule } from './registrar/RegistrarWorkspace';
import HrWorkspace, { isHrModule } from './hr/HrWorkspace';
import ExamsWorkspace, { isExamsModule } from './exams/ExamsWorkspace';

interface ModuleLocationState {
  module?: DashboardModule;
  group?: string;
}

/**
 * Legacy dashboards linked modules by route strings such as
 * "timetable.php", "director-academics.php#reports" or "../programs.php".
 * Normalise any of those back to the clean slug the API expects.
 */
function normalizeModuleKey(raw: string): string {
  let key = (raw || '').trim().toLowerCase();
  if (!key) return '';
  key = key.split(/[?#]/)[0];
  key = key.replace(/\\/g, '/');
  key = key.replace(/^[./]+/, '');
  key = key.replace(/^.*\//, '');
  key = key.replace(/\.(php|html?)$/, '');
  key = key.replace(/[\s_]+/g, '-');
  key = key.replace(/[^a-z0-9-]/g, '');
  return key.replace(/-+/g, '-').replace(/^-|-$/g, '');
}

function formatCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === '') return '—';
  return String(value);
}

function DetailTable({ detail }: { detail: ModuleDetail }) {
  if (detail.rows.length === 0) {
    return <p className="dash-empty">No records are available for this module yet.</p>;
  }
  return (
    <div className="dash-table-wrap">
      <table className="dash-table">
        <thead>
          <tr>
            {detail.columns.map((col) => (
              <th key={col.key}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {detail.rows.map((row, index) => (
            <tr key={index}>
              {detail.columns.map((col, colIndex) => (
                <td key={col.key} data-label={col.label} className={colIndex === 0 ? 'dash-table__primary' : ''}>
                  {formatCell(row[col.key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DetailList({ detail }: { detail: ModuleDetail }) {
  if (detail.rows.length === 0) {
    return <p className="dash-empty">Nothing to show here yet.</p>;
  }
  return (
    <ul className="dash-detail-list">
      {detail.rows.map((row, index) => {
        const title = String(row.title ?? row.label ?? 'Item');
        const body = String(row.body ?? row.message ?? row.excerpt ?? '');
        const date = String(row.date ?? row.publishedAt ?? row.created_at ?? '');
        return (
          <li key={index}>
            <strong>{title}</strong>
            {body && <p>{body}</p>}
            {date && <span>{date}</span>}
          </li>
        );
      })}
    </ul>
  );
}

function DetailSummary({ detail }: { detail: ModuleDetail }) {
  return (
    <div className="dash-summary-grid">
      {detail.summary.map((item) => (
        <div className="dash-summary" key={item.label}>
          <span className="dash-summary__value">{item.value}</span>
          <span className="dash-summary__label">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function ModulePage() {
  const { key = '' } = useParams();
  const location = useLocation();
  const state = (location.state as ModuleLocationState | null) ?? null;
  const { status } = useAuth();
  const normalizedKey = normalizeModuleKey(key);

  const { data: modulesData, isLoading: modulesLoading } = useQuery({
    queryKey: ['dashboard-modules'],
    queryFn: ({ signal }) => dashboardApi.getModules(signal),
    staleTime: 5 * 60 * 1000,
    enabled: status === 'authenticated',
    retry: (count, err) => {
      const s = err instanceof Error && 'status' in err ? Number((err as { status?: number }).status) : 0;
      if (s === 401 || s === 403) return false;
      return count < 2;
    },
  });

  const fallback = modulesData?.groups
    .flatMap((group) => group.children.map((child) => ({ module: child, group: group.title })))
    .find((entry) => normalizeModuleKey(entry.module.key) === normalizedKey);

  const module = state?.module ?? fallback?.module;
  const groupTitle = state?.group ?? fallback?.group ?? 'Module';

  const detailQuery = useQuery({
    queryKey: ['dashboard-module', normalizedKey],
    queryFn: ({ signal }) => dashboardApi.getModule(normalizedKey, signal),
    enabled: Boolean(module) && !(module && isBursarModule(module)) && !(module && isRegistrarModule(module)) && !(module && isHrModule(module)) && !(module && isExamsModule(module)) && status === 'authenticated',
    staleTime: 60 * 1000,
    retry: (count, err) => {
      const s = err instanceof Error && 'status' in err ? Number((err as { status?: number }).status) : 0;
      if (s === 401 || s === 403) return false;
      return count < 2;
    },
  });

  const detail = detailQuery.data;
  const title = detail?.title ?? module?.title ?? 'Module';
  const href = detail?.href ?? module?.href ?? '';

  if (!module && !modulesLoading) {
    return (
      <div className="dash-module-page">
        <div className="dash-module-page__head">
          <div>
            <Link to="/dashboard" className="dash-back">
              <ArrowLeft size={16} /> Dashboard
            </Link>
            <p className="dash-module-page__group">{groupTitle}</p>
            <h1>Module unavailable</h1>
          </div>
        </div>
        <div className="dash-state dash-state--inline">
          <AlertCircle size={30} />
          <h2>This module is not available for your role</h2>
          <p>
            It may have been renamed, or it is not part of your office&apos;s workspace. Use the
            dashboard menu to open a module you are permitted to access.
          </p>
          <Link to="/dashboard" className="dash-btn">
            <ArrowLeft size={15} /> Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  const group = (groupTitle || '').toLowerCase();

  if (module && isBursarModule(module) && /(finance|bursar|accounts|payment|revenue|budget|expenditure|payroll oversight|fees|debt)/.test(group + ' ' + module.title.toLowerCase())) {
    return <BursarWorkspace module={module} groupTitle={groupTitle} />;
  }

  if (module && isRegistrarModule(module) && /(academic|registrar|admission|student|curriculum|program|course|exam|result|grade|timetable|calendar|quality|research|accreditation|partnership|lecturer)/.test(group + ' ' + module.title.toLowerCase())) {
    return <RegistrarWorkspace module={module} groupTitle={groupTitle} />;
  }

  if (module && isHrModule(module) && /(human resource|hr|staff|recruit|leave|attendance|performance|training|disciplinary|licensing|deployment|payroll \(hr|payroll hr|salary view|payslips)/.test(group + ' ' + module.title.toLowerCase())) {
    return <HrWorkspace module={module} groupTitle={groupTitle} />;
  }

  if (module && isExamsModule(module) && /(exam|result|grade|assessment|mark)/.test(group + ' ' + module.title.toLowerCase())) {
    return <ExamsWorkspace module={module} groupTitle={groupTitle} />;
  }

  return (
    <div className="dash-module-page">
      <div className="dash-module-page__head">
        <div>
          <Link to="/dashboard" className="dash-back">
            <ArrowLeft size={16} /> Dashboard
          </Link>
          <p className="dash-module-page__group">{groupTitle}</p>
          <h1>{title}</h1>
        </div>
        {href && (
          <a
            className="dash-btn dash-btn--gold"
            href={phpUrl(href)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open full module <ExternalLink size={15} />
          </a>
        )}
      </div>

      {detailQuery.isError && (
        <div className="dash-state dash-state--inline">
          <AlertCircle size={30} />
          <h2>Module data unavailable</h2>
          <p>{detailQuery.error instanceof Error ? detailQuery.error.message : 'Please try again.'}</p>
          <button type="button" className="dash-btn" onClick={() => detailQuery.refetch()}>
            <RefreshCw size={15} /> Retry
          </button>
        </div>
      )}

      {!detailQuery.isError && (
        <div className="dash-panel">
          {detailQuery.isLoading || !detail ? (
            <div className="dash-skeleton dash-skeleton--panel" />
          ) : (
            <>
              {detail.note && <p className="dash-module-page__note">{detail.note}</p>}
              {detail.kind === 'summary' && <DetailSummary detail={detail} />}
              {detail.kind === 'table' && <DetailTable detail={detail} />}
              {detail.kind === 'list' && <DetailList detail={detail} />}
              {detail.kind === 'info' && (
                <div className="dash-module-page__info">
                  <p>
                    This module is available in your role workspace. Live preview data appears here when available, and the full management actions remain available in the original module (permissions preserved).
                  </p>
                  {href && (
                    <a className="dash-btn" href={phpUrl(href)} target="_blank" rel="noopener noreferrer">
                      Launch {title} <ExternalLink size={15} />
                    </a>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
