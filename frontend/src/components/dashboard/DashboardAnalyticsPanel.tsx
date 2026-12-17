import { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer, AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell,
} from 'recharts';
import { CalendarRange, Download, Printer, RefreshCw, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import type { AnalyticsChart, DashboardAnalytics, AnalyticsKpi } from '@/types/dashboard';

const RANGES: { key: string; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: '7d', label: '7 days' },
  { key: '30d', label: '30 days' },
  { key: '90d', label: '90 days' },
  { key: 'this_month', label: 'This month' },
  { key: 'last_month', label: 'Last month' },
  { key: 'this_quarter', label: 'This quarter' },
  { key: 'this_year', label: 'This year' },
  { key: 'last_year', label: 'Last year' },
  { key: 'custom', label: 'Custom' },
];

const COLORS = ['#315f7d','#2f6b4f','#d4a017','#b45353','#6b7280','#7c6f9b','#1f8a9d','#8a5a44'];

function fmtValue(value: number | string, format?: AnalyticsKpi['format']): string {
  const n = typeof value === 'string' ? Number(value) : value;
  if (format === 'currency') {
    const num = Number.isFinite(n) ? (n as number) : 0;
    const abs = Math.abs(num);
    if (abs >= 1_000_000_000) return `UGX ${(num/1_000_000_000).toFixed(2)}B`;
    if (abs >= 1_000_000) return `UGX ${(num/1_000_000).toFixed(2)}M`;
    return `UGX ${Math.round(num).toLocaleString('en-UG')}`;
  }
  if (format === 'percent') return `${Number(n || 0).toFixed(1)}%`;
  const num = Number.isFinite(n) ? (n as number) : 0;
  return Math.round(num).toLocaleString('en-UG');
}

function shortLabel(label: string): string {
  if (!label) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(label)) {
    const d = new Date(label + 'T00:00:00');
    if (!Number.isNaN(d.getTime())) return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }
  if (/^\d{4}-\d{2}$/.test(label)) {
    const [y,m] = label.split('-').map(Number);
    const d = new Date(y, (m||1)-1, 1);
    return d.toLocaleDateString(undefined, { month: 'short', year: '2-digit' });
  }
  return label.length > 12 ? label.slice(0, 12) + '…' : label;
}

function ChangeBadge({ change }: { change?: number | null }) {
  if (change === null || change === undefined) return <span className="an-kpi__change is-flat"><Minus size={12} /> no prior data</span>;
  const up = change >= 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return <span className={`an-kpi__change ${up ? 'is-up' : 'is-down'}`}><Icon size={12} /> {Math.abs(change).toFixed(1)}% vs previous</span>;
}

function EmptyChart({ label = 'No data available for the selected period.' }: { label?: string }) {
  return <div className="an-empty"><p>{label}</p></div>;
}

function chartData(chart: AnalyticsChart) {
  return chart.labels.map((label, i) => {
    const row: Record<string, string | number> = { name: label, label: shortLabel(label) };
    chart.series.forEach((s) => { row[s.name] = Number(s.values[i] ?? 0); });
    return row;
  });
}

function hasData(chart: AnalyticsChart): boolean {
  return chart.labels.length > 0 && chart.series.some(s => s.values.some(v => Number(v) !== 0));
}

function linearForecast(values: number[]): { next: number; slope: number; confidence: number } | null {
  const ys = values.map((v) => Number(v || 0));
  if (ys.length < 3) return null;
  const n = ys.length;
  const meanX = (n - 1) / 2;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    const dx = i - meanX;
    num += dx * (ys[i] - meanY);
    den += dx * dx;
  }
  if (den === 0) return null;
  const slope = num / den;
  const intercept = meanY - slope * meanX;
  const next = intercept + slope * n;
  // R^2 as a simple confidence signal (0-100)
  let ssTot = 0;
  let ssRes = 0;
  for (let i = 0; i < n; i++) {
    const fit = intercept + slope * i;
    ssTot += (ys[i] - meanY) ** 2;
    ssRes += (ys[i] - fit) ** 2;
  }
  const r2 = ssTot === 0 ? 1 : Math.max(0, 1 - ssRes / ssTot);
  return { next: Math.max(0, next), slope, confidence: Math.round(r2 * 100) };
}

function paletteFor(index: number, seriesColor?: string) {
  return seriesColor || COLORS[index % COLORS.length];
}

function RenderChart({ chart, height = 300 }: { chart: AnalyticsChart; height?: number }) {
  if (!hasData(chart)) return <EmptyChart />;
  const data = chartData(chart);
  const commonAxis = { tick: { fontSize: 12, fill: '#68747C' }, axisLine: false as const, tickLine: false as const };
  const tooltipStyle = { borderRadius: 12, border: '1px solid #E3DDD3', boxShadow: '0 10px 30px rgba(16,44,67,0.08)' };

  if (chart.type === 'pie' || chart.type === 'donut') {
    const series = chart.series[0];
    const pieData = chart.labels.map((l, i) => ({ name: l, value: Number(series?.values[i] ?? 0) })).filter(d => d.value > 0);
    if (!pieData.length) return <EmptyChart />;
    return (
      <div className="an-chart__pie-wrap">
        <ResponsiveContainer width="100%" height={height}>
          <PieChart>
            <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={chart.type === 'donut' ? '58%' : 0} outerRadius="80%" paddingAngle={2} stroke="none">
              {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip formatter={(v: unknown) => Number(Array.isArray(v)?v[0]:v ?? 0).toLocaleString()} contentStyle={tooltipStyle} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (chart.type === 'bar' || chart.type === 'stacked-bar' || chart.type === 'horizontal-bar') {
    const horizontal = chart.type === 'horizontal-bar' || chart.horizontal;
    return (
      <ResponsiveContainer width="100%" height={Math.max(height, horizontal ? chart.labels.length * 44 : height)}>
        <BarChart data={data} layout={horizontal ? 'vertical' : 'horizontal'} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#ebe6de" vertical={!horizontal} />
          {horizontal ? <XAxis type="number" {...commonAxis} /> : <XAxis dataKey="label" {...commonAxis} />}
          {horizontal ? <YAxis type="category" dataKey="label" width={120} {...commonAxis} /> : <YAxis {...commonAxis} width={56} />}
          <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => Number(Array.isArray(v)?v[0]:v ?? 0).toLocaleString()} />
          <Legend />
          {chart.series.map((s, i) => <Bar key={s.name} dataKey={s.name} fill={paletteFor(i, s.color)} radius={[6,6,0,0]} stackId={chart.type==='stacked-bar' ? 'a' : undefined} maxBarSize={48} />)}
        </BarChart>
      </ResponsiveContainer>
    );
  }

  if (chart.type === 'line') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#ebe6de" />
          <XAxis dataKey="label" {...commonAxis} />
          <YAxis {...commonAxis} width={56} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => Number(Array.isArray(v)?v[0]:v ?? 0).toLocaleString()} />
          <Legend />
          {chart.series.map((s, i) => <Line key={s.name} type="monotone" dataKey={s.name} stroke={paletteFor(i, s.color)} strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />)}
        </LineChart>
      </ResponsiveContainer>
    );
  }

  // area default
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <defs>
          {chart.series.map((s, i) => (
            <linearGradient key={s.name} id={`g-${i}-${s.name.replace(/\W/g,'')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={paletteFor(i, s.color)} stopOpacity={0.28} />
              <stop offset="95%" stopColor={paletteFor(i, s.color)} stopOpacity={0.02} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#ebe6de" />
        <XAxis dataKey="label" {...commonAxis} />
        <YAxis {...commonAxis} width={56} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => Number(Array.isArray(v)?v[0]:v ?? 0).toLocaleString()} />
        <Legend />
        {chart.series.map((s, i) => <Area key={s.name} type="monotone" dataKey={s.name} stroke={paletteFor(i, s.color)} fill={`url(#g-${i}-${s.name.replace(/\W/g,'')})`} strokeWidth={2.2} />)}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export default function DashboardAnalyticsPanel({
  analytics,
  loading,
  range,
  from,
  to,
  onRangeChange,
  onCustomApply,
  onRefresh,
}: {
  analytics?: DashboardAnalytics;
  loading?: boolean;
  range: string;
  from: string;
  to: string;
  onRangeChange: (range: string) => void;
  onCustomApply: (from: string, to: string) => void;
  onRefresh: () => void;
}) {
  const [localFrom, setLocalFrom] = useState(from);
  const [localTo, setLocalTo] = useState(to);
  const [chartType, setChartType] = useState<'area'|'line'|'bar'>('area');

  useEffect(() => { setLocalFrom(from); }, [from]);
  useEffect(() => { setLocalTo(to); }, [to]);

  const main = useMemo(() => {
    if (!analytics?.mainChart) return null;
    return { ...analytics.mainChart, type: chartType } as AnalyticsChart;
  }, [analytics, chartType]);

  const exportCsv = () => {
    if (!analytics) return;
    const rows: string[][] = [['KPI','Value','Hint','Change %']];
    analytics.kpis.forEach(k => rows.push([k.label, String(k.value), k.hint || '', k.change == null ? '' : String(k.change)]));
    rows.push([]);
    rows.push([analytics.mainChart.title]);
    rows.push(['Label', ...analytics.mainChart.series.map(s=>s.name)]);
    analytics.mainChart.labels.forEach((l,i) => rows.push([l, ...analytics.mainChart.series.map(s=>String(s.values[i] ?? 0))]));
    if (analytics.breakdown?.rows?.length) {
      rows.push([]); rows.push([analytics.breakdown.title]);
      rows.push(analytics.breakdown.columns.map(c=>c.label));
      analytics.breakdown.rows.forEach(r => rows.push(analytics.breakdown.columns.map(c => String(r[c.key] ?? ''))));
    }
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `isnm-analytics-${analytics.range.start}-to-${analytics.range.end}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="an-panel">
      <header className="an-panel__head">
        <div>
          <p className="an-panel__eyebrow"><CalendarRange size={14} /> Analytics & Business Intelligence</p>
          <h2 className="an-panel__title">Performance overview</h2>
          <p className="an-panel__sub">Live indicators calculated from real system records for the selected period.</p>
        </div>
        <div className="an-panel__actions">
          <button type="button" className="dash-btn" onClick={onRefresh} disabled={loading}><RefreshCw size={15} /> Refresh</button>
          <button type="button" className="dash-btn" onClick={exportCsv} disabled={!analytics}><Download size={15} /> Export CSV</button>
          <button type="button" className="dash-btn" onClick={() => window.print()}><Printer size={15} /> Print</button>
        </div>
      </header>

      <div className="an-filters">
        <div className="an-filters__ranges">
          {RANGES.map(r => (
            <button key={r.key} type="button" className={`an-range${range === r.key ? ' is-active' : ''}`} onClick={() => onRangeChange(r.key)} disabled={loading}>
              {r.label}
            </button>
          ))}
        </div>
        {range === 'custom' && (
          <div className="an-filters__custom">
            <label><span>From</span><input type="date" value={localFrom} onChange={e=>setLocalFrom(e.target.value)} /></label>
            <label><span>To</span><input type="date" value={localTo} onChange={e=>setLocalTo(e.target.value)} /></label>
            <button type="button" className="dash-btn dash-btn--gold" onClick={() => onCustomApply(localFrom, localTo)} disabled={loading || !localFrom || !localTo}>Apply</button>
          </div>
        )}
        {analytics?.range && <p className="an-filters__meta">Showing: <strong>{analytics.range.label}</strong> ({analytics.range.start} to {analytics.range.end})</p>}
      </div>

      {loading && !analytics ? (
        <div className="an-skeleton-grid">{Array.from({length:4}).map((_,i)=><div key={i} className="dash-skeleton dash-skeleton--stat" />)}</div>
      ) : null}

      {analytics && (
        <>
          <div className="an-kpis">
            {analytics.kpis.map((k) => (
              <article key={k.label} className={`an-kpi an-kpi--${k.tone || 'navy'}`}>
                <div className="an-kpi__top">
                  <span className="an-kpi__label">{k.label}</span>
                  <span className="an-kpi__value">{fmtValue(k.value, k.format)}</span>
                </div>
                {k.hint && <span className="an-kpi__hint">{k.hint}</span>}
                <ChangeBadge change={k.change} />
              </article>
            ))}
          </div>

          {analytics.notes?.length > 0 && <div className="an-notes">{analytics.notes.map((n,i)=><p key={i}>{n}</p>)}</div>}

          <div className="an-main">
            <div className="dash-panel an-chart-card an-chart-card--main">
              <header className="dash-panel__head">
                <h2>{analytics.mainChart.title}</h2>
                <div className="an-chart-toggle">
                  {(['area','line','bar'] as const).map(t => (
                    <button key={t} type="button" className={chartType===t?'is-active':''} onClick={()=>setChartType(t)}>{t}</button>
                  ))}
                </div>
              </header>
              {main && <RenderChart chart={main} height={340} />}
            </div>

            <div className="dash-panel an-chart-card">
              <header className="dash-panel__head"><h2>{analytics.charts[0]?.title || 'Distribution'}</h2></header>
              {analytics.charts[0] ? <RenderChart chart={analytics.charts[0]} height={300} /> : <EmptyChart label="No distribution data available." />}
            </div>
          </div>

          <div className="an-grid">
            {analytics.charts.slice(1).map((chart, idx) => (
              <div className="dash-panel an-chart-card" key={`${chart.title}-${idx}`}>
                <header className="dash-panel__head"><h2>{chart.title}</h2></header>
                <RenderChart chart={chart} height={280} />
              </div>
            ))}
          </div>

          {(() => {
            const series = analytics.mainChart.series[0];
            const forecast = series ? linearForecast(series.values.map(Number)) : null;
            const last = series?.values?.length ? Number(series.values[series.values.length - 1]) : null;
            if (!forecast || !series || last === null) return null;
            const dir = forecast.slope >= 0 ? 'upward' : 'downward';
            return (
              <div className="dash-panel an-highlights">
                <header className="dash-panel__head"><h2>Predictive insight (real-data)</h2><span className="dash-panel__note">Math model</span></header>
                <ul>
                  <li><strong>Trend:</strong> {series.name} shows a {dir} trajectory (slope {forecast.slope.toFixed(2)} per period) based on the selected real records.</li>
                  <li><strong>Next-period projection:</strong> {Math.round(forecast.next).toLocaleString('en-UG')} (last actual: {Math.round(last).toLocaleString('en-UG')}).</li>
                  <li><strong>Model confidence:</strong> {forecast.confidence}% (linear regression fit on live series; use as guidance, not a guarantee).</li>
                </ul>
              </div>
            );
          })()}

          {analytics.highlights?.length > 0 && (
            <div className="dash-panel an-highlights">
              <header className="dash-panel__head"><h2>Key insights</h2></header>
              <ul>{analytics.highlights.map((h,i)=><li key={i}>{h}</li>)}</ul>
            </div>
          )}

          {analytics.breakdown?.rows?.length > 0 && (
            <div className="dash-panel an-breakdown">
              <header className="dash-panel__head"><h2>{analytics.breakdown.title}</h2><span className="dash-panel__note">Live data</span></header>
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr>{analytics.breakdown.columns.map(c=><th key={c.key}>{c.label}</th>)}</tr></thead>
                  <tbody>
                    {analytics.breakdown.rows.map((row, i) => (
                      <tr key={i}>
                        {analytics.breakdown.columns.map((c,ci)=><td key={c.key} data-label={c.label} className={ci===0?'dash-table__primary':''}>{typeof row[c.key] === 'number' ? Number(row[c.key]).toLocaleString() : String(row[c.key] ?? '—')}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
