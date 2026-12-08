import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Clock, Layers, MapPin, PlusCircle } from 'lucide-react';
import type {
  ActiveView,
  CampusIssue,
  DepartmentConfig,
  IssueHistoryEntry,
} from '../types/campus';
import {
  computeCampusMetrics,
  computeCategoryBreakdown,
  computeDailyTrends,
  computeDepartmentStats,
  computeLocationHotspots,
} from '../utils/analytics';
import { CHART_TOOLTIP_STYLE } from '../utils/issueFormatting';
import { DataOriginLabel, PriorityLabel, StatusLabel } from '../components/StatusIndicator';
import { MonospacedNoteCard, StatusBadge } from '../components/TechnicalPrimitives';

interface OverviewPageProps {
  issues: CampusIssue[];
  departments: DepartmentConfig[];
  history: IssueHistoryEntry[];
  onSelectIssue: (issue: CampusIssue) => void;
  onNavigate: (view: ActiveView) => void;
}

export function OverviewPage({
  issues,
  departments,
  history,
  onSelectIssue,
  onNavigate,
}: OverviewPageProps) {
  const [originFilter, setOriginFilter] = useState<'all' | 'user' | 'sample'>('all');
  const [heroImageError, setHeroImageError] = useState(false);

  const filteredIssues = useMemo(() => {
    if (originFilter === 'all') return issues;
    return issues.filter((i) => i.dataOrigin === originFilter);
  }, [issues, originFilter]);

  const metrics = useMemo(() => computeCampusMetrics(filteredIssues), [filteredIssues]);
  const categoryData = useMemo(
    () => computeCategoryBreakdown(filteredIssues),
    [filteredIssues]
  );
  const departmentData = useMemo(
    () => computeDepartmentStats(filteredIssues, departments),
    [filteredIssues, departments]
  );
  const locationHotspots = useMemo(
    () => computeLocationHotspots(filteredIssues).slice(0, 5),
    [filteredIssues]
  );
  const dailyTrends = useMemo(() => computeDailyTrends(filteredIssues), [filteredIssues]);

  const latestHighlightLog = history[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Technical Minimalist Hero Command Header */}
      <section className="blueprint-panel p-6 sm:p-8 bg-[#F7F7F5]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge label="OPEN OPS // FIRESTORE SYNC" tone="forest" />
              <span className="font-mono-data text-[10px] uppercase tracking-[0.1em] text-[#4A4A46]">
                6 CAMPUS UNITS · REAL-TIME TRIAGE
              </span>
            </div>

            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[0.94] text-[#1A3C2B]">
              Campus Operations Command Center
            </h2>

            <p className="border-l border-[#1A3C2B]/40 pl-3.5 font-mono-data text-[13px] uppercase tracking-[0.06em] leading-relaxed text-[#4A4A46]">
              Showing {filteredIssues.length} records ({metrics.userReports} user-submitted ·{' '}
              {metrics.sampleReports} labeled sample)
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div
                role="group"
                aria-label="Filter operations data by origin"
                className="inline-flex items-center border border-[#3A3A38]/25 bg-[#FFFFFF] p-0.5 rounded-[2px]"
              >
                {(
                  [
                    { id: 'all', label: 'All Data' },
                    { id: 'user', label: 'User Submitted' },
                    { id: 'sample', label: 'Sample Only' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={originFilter === tab.id}
                    onClick={() => setOriginFilter(tab.id)}
                    className={`px-3 py-1.5 font-mono-data text-[10px] uppercase tracking-[0.08em] rounded-[2px] transition-colors whitespace-nowrap cursor-pointer ${
                      originFilter === tab.id
                        ? 'bg-[#1A3C2B] text-[#F7F7F5] font-semibold'
                        : 'text-[#4A4A46] hover:text-[#1A3C2B]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onNavigate('report')}
                className="blueprint-btn-primary inline-flex items-center gap-1.5 px-4 py-2 font-mono-data text-[10px] uppercase tracking-[0.1em] font-semibold cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Log Campus Issue</span>
              </button>
            </div>
          </div>

          {/* Right Wireframe Orbit Container + Luminosity Blended Aerial Graphic */}
          <div className="lg:col-span-4 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[240px] aspect-square border border-[#3A3A38]/25 bg-[#FFFFFF] p-4 flex items-center justify-center rounded-[2px]">
              {/* Dashed Circular Orbit Wireframe */}
              <svg
                viewBox="0 0 220 220"
                className="pointer-events-none absolute inset-0 w-full h-full animate-orbit-slow"
                aria-hidden="true"
              >
                <circle
                  cx="110"
                  cy="110"
                  r="98"
                  fill="none"
                  stroke="#1A3C2B"
                  strokeWidth="1"
                  strokeOpacity="0.3"
                  strokeDasharray="4 4"
                />
                <rect x="106" y="8" width="8" height="8" fill="#FF8C69" stroke="#1A3C2B" strokeWidth="1" />
                <rect x="192" y="150" width="8" height="8" fill="#9EFFBF" stroke="#1A3C2B" strokeWidth="1" />
                <rect x="20" y="150" width="8" height="8" fill="#F4D35E" stroke="#1A3C2B" strokeWidth="1" />
              </svg>

              <div className="relative w-full h-full overflow-hidden border border-[#3A3A38]/25 bg-[#F7F7F5]">
                {heroImageError ? (
                  <div
                    className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#F7F7F5]"
                    aria-label="Architectural blueprint campus grid schematic"
                  >
                    <svg viewBox="0 0 120 120" className="w-20 h-20 text-[#1A3C2B]" aria-hidden="true">
                      <rect x="12" y="12" width="96" height="96" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
                      <line x1="60" y1="12" x2="60" y2="108" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.4" />
                      <line x1="12" y1="60" x2="108" y2="60" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.4" />
                      <rect x="34" y="34" width="52" height="52" fill="#9EFFBF" fillOpacity="0.35" stroke="currentColor" strokeWidth="1.2" />
                    </svg>
                    <span className="font-mono-data text-[9px] uppercase tracking-[0.1em] text-[#1A3C2B] mt-2">
                      QUAD BLUEPRINT // SECTOR 01
                    </span>
                  </div>
                ) : (
                  <img
                    src="/src/assets/images/campus_blueprint_aerial_1796712940308.jpg"
                    alt="Aerial blueprint view of the campus quad and engineering facilities"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImageError(true)}
                    className="w-full h-full object-cover mix-blend-luminosity opacity-90 hover:mix-blend-normal hover:opacity-100 transition-all duration-200"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Primary KPI Grid (1px Hairline Matrix) */}
      <section aria-label="Key Campus Operational Metrics">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-px bg-[#3A3A38]/20 border border-[#3A3A38]/20">
          <div className="bg-[#F7F7F5] p-5 space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-[#1A3C2B] shrink-0" aria-hidden="true" />
              <p className="font-mono-data text-[10px] uppercase tracking-[0.1em] text-[#4A4A46]">
                Total Reports
              </p>
            </div>
            <p className="text-3xl font-display font-bold font-mono-data text-[#161816]">
              {metrics.totalReports}
            </p>
            <p className="font-mono-data text-[10px] text-[#4A4A46]">Tracked in Firestore</p>
          </div>

          <div className="bg-[#F7F7F5] p-5 space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-[#1A3C2B] border border-[#1A3C2B] shrink-0" aria-hidden="true" />
              <p className="font-mono-data text-[10px] uppercase tracking-[0.1em] text-[#4A4A46]">
                Pending Triage
              </p>
            </div>
            <p className="text-3xl font-display font-bold font-mono-data text-[#1A3C2B]">
              {metrics.pendingIssues}
            </p>
            <p className="font-mono-data text-[10px] text-[#4A4A46]">Submitted / Assigned</p>
          </div>

          <div className="bg-[#F7F7F5] p-5 space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-[#F4D35E] border border-[#3A3A38]/40 shrink-0" aria-hidden="true" />
              <p className="font-mono-data text-[10px] uppercase tracking-[0.1em] text-[#4A4A46]">
                In Progress
              </p>
            </div>
            <p className="text-3xl font-display font-bold font-mono-data text-[#7C4A03]">
              {metrics.inProgressIssues}
            </p>
            <p className="font-mono-data text-[10px] text-[#4A4A46]">Active field dispatch</p>
          </div>

          <div className="bg-[#F7F7F5] p-5 space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-[#9EFFBF] border border-[#1A3C2B]/50 shrink-0" aria-hidden="true" />
              <p className="font-mono-data text-[10px] uppercase tracking-[0.1em] text-[#4A4A46]">
                Resolved &amp; Closed
              </p>
            </div>
            <p className="text-3xl font-display font-bold font-mono-data text-[#1A3C2B]">
              {metrics.resolvedIssues}
            </p>
            <p className="font-mono-data text-[10px] text-[#4A4A46]">Completed tickets</p>
          </div>

          <div className="bg-[#F7F7F5] p-5 space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-[#FF8C69] border border-[#8B1E1E]/40 shrink-0" aria-hidden="true" />
              <p className="font-mono-data text-[10px] uppercase tracking-[0.1em] text-[#4A4A46]">
                Critical Open
              </p>
            </div>
            <p className="text-3xl font-display font-bold font-mono-data text-[#8B1E1E]">
              {metrics.criticalIssues}
            </p>
            <p className="font-mono-data text-[10px] text-[#4A4A46]">Immediate attention</p>
          </div>

          <div className="bg-[#F7F7F5] p-5 space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-[#3A3A38] shrink-0" aria-hidden="true" />
              <p className="font-mono-data text-[10px] uppercase tracking-[0.1em] text-[#4A4A46]">
                Avg Resolution
              </p>
            </div>
            <p className="text-3xl font-display font-bold font-mono-data text-[#161816]">
              {metrics.avgResolutionHours !== null ? `${metrics.avgResolutionHours}h` : '—'}
            </p>
            <p className="font-mono-data text-[10px] text-[#4A4A46]">From resolved timestamps</p>
          </div>
        </div>
      </section>

      {filteredIssues.length === 0 ? (
        <div className="blueprint-panel p-10 text-center space-y-3 bg-[#F7F7F5]">
          <Layers className="w-8 h-8 text-[#4A4A46] mx-auto" aria-hidden="true" />
          <h3 className="font-display text-lg font-bold text-[#1A3C2B]">
            No issues match the selected data filter
          </h3>
          <p className="text-sm text-[#4A4A46] max-w-md mx-auto">
            Submit a new campus infrastructure issue or switch back to All Data to inspect existing records.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="blueprint-btn-primary inline-flex items-center gap-2 px-4 py-2 font-mono-data text-[11px] uppercase tracking-[0.1em] font-semibold cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            <span>Submit First Issue</span>
          </button>
        </div>
      ) : (
        <>
          {/* 2x2 Bento Feature Grid separated by 1px Grid Hairlines */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-[#3A3A38]/20 border border-[#3A3A38]/20">
            {/* Cell 1: Reports by Category (Coral Accent) */}
            <section className="bg-[#F7F7F5] p-6 sm:p-8 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-[#FF8C69] border border-[#1A3C2B]/30 shrink-0" aria-hidden="true" />
                    <span className="font-mono-data text-[10px] uppercase tracking-[0.1em] text-[#4A4A46]">
                      BENTO 01 // CATEGORY VOLUME
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#1A3C2B]">Reports by Category</h3>
                  <p className="text-xs text-[#4A4A46]">Open vs resolved volume per infrastructure type</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('analytics')}
                  className="font-mono-data text-[10px] uppercase tracking-[0.1em] font-semibold text-[#1A3C2B] hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <span>Full Analytics</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="blueprint-inset p-3">
                <div className="h-64 w-full" aria-hidden="true">
                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                    initialDimension={{ width: 520, height: 256 }}
                  >
                    <BarChart data={categoryData} margin={{ top: 8, right: 12, left: -16, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(58, 58, 56, 0.16)" vertical={false} />
                      <XAxis
                        dataKey="category"
                        tick={{ fontSize: 10, fill: '#4A4A46', fontFamily: 'JetBrains Mono' }}
                        tickFormatter={(v: string) => (v.length > 12 ? `${v.slice(0, 11)}…` : v)}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 10, fill: '#4A4A46', fontFamily: 'JetBrains Mono' }}
                      />
                      <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                      <Bar dataKey="open" name="Open" stackId="a" fill="#1A3C2B" />
                      <Bar dataKey="resolved" name="Resolved" stackId="a" fill="#9EFFBF" stroke="#1A3C2B" strokeWidth={0.5} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <table className="sr-only">
                <caption>Reports by Category Summary</caption>
                <thead>
                  <tr>
                    <th scope="col">Category</th>
                    <th scope="col">Open</th>
                    <th scope="col">Resolved</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryData.map((row) => (
                    <tr key={row.category}>
                      <td>{row.category}</td>
                      <td>{row.open}</td>
                      <td>{row.resolved}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* Cell 2: 7-Day Issue & Resolution Trend (Mint Accent) */}
            <section className="bg-[#F7F7F5] p-6 sm:p-8 space-y-5">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-[#9EFFBF] border border-[#1A3C2B]/30 shrink-0" aria-hidden="true" />
                  <span className="font-mono-data text-[10px] uppercase tracking-[0.1em] text-[#4A4A46]">
                    BENTO 02 // VELOCITY CURVE
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#1A3C2B]">
                  7-Day Issue &amp; Resolution Trend
                </h3>
                <p className="text-xs text-[#4A4A46]">Submitted vs resolved volume by creation day</p>
              </div>

              <div className="blueprint-inset p-3">
                <div className="h-64 w-full" aria-hidden="true">
                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                    initialDimension={{ width: 520, height: 256 }}
                  >
                    <AreaChart data={dailyTrends} margin={{ top: 8, right: 12, left: -16, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(58, 58, 56, 0.16)" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 10, fill: '#4A4A46', fontFamily: 'JetBrains Mono' }}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 10, fill: '#4A4A46', fontFamily: 'JetBrains Mono' }}
                      />
                      <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                      <Area
                        type="monotone"
                        dataKey="submitted"
                        name="Submitted"
                        stroke="#1A3C2B"
                        fill="#1A3C2B"
                        fillOpacity={0.14}
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="resolved"
                        name="Resolved"
                        stroke="#D9532B"
                        fill="#FF8C69"
                        fillOpacity={0.22}
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <table className="sr-only">
                <caption>7-Day Issue and Resolution Trend Summary</caption>
                <thead>
                  <tr>
                    <th scope="col">Day</th>
                    <th scope="col">Submitted</th>
                    <th scope="col">Resolved</th>
                  </tr>
                </thead>
                <tbody>
                  {dailyTrends.map((day) => (
                    <tr key={day.label}>
                      <td>{day.label}</td>
                      <td>{day.submitted}</td>
                      <td>{day.resolved}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* Cell 3: Department Workload & Performance (Gold Accent) */}
            <section className="bg-[#F7F7F5] p-6 sm:p-8 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-[#F4D35E] border border-[#1A3C2B]/30 shrink-0" aria-hidden="true" />
                    <span className="font-mono-data text-[10px] uppercase tracking-[0.1em] text-[#4A4A46]">
                      BENTO 03 // UNIT THROUGHPUT
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#1A3C2B]">
                    Department Workload &amp; Performance
                  </h3>
                  <p className="text-xs text-[#4A4A46]">Active queues and resolution rates across 6 campus teams</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('departments')}
                  className="font-mono-data text-[10px] uppercase tracking-[0.1em] font-semibold text-[#1A3C2B] hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <span>Workspaces</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="overflow-x-auto blueprint-inset p-3">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#3A3A38]/20 text-[#4A4A46]">
                      <th scope="col" className="py-2 pr-4 font-mono-data text-[10px] uppercase tracking-[0.08em]">
                        Department
                      </th>
                      <th scope="col" className="py-2 px-3 font-mono-data text-[10px] uppercase tracking-[0.08em] text-right">
                        SLA Target
                      </th>
                      <th scope="col" className="py-2 px-3 font-mono-data text-[10px] uppercase tracking-[0.08em] text-right">
                        Open Queue
                      </th>
                      <th scope="col" className="py-2 px-3 font-mono-data text-[10px] uppercase tracking-[0.08em] text-right">
                        Resolved
                      </th>
                      <th scope="col" className="py-2 pl-3 font-mono-data text-[10px] uppercase tracking-[0.08em] text-right">
                        Resolution Rate
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {departmentData.map((dept) => (
                      <tr key={dept.department} className="border-b border-[#3A3A38]/12 last:border-0">
                        <td className="py-2.5 pr-4 font-medium text-[#161816]">{dept.department}</td>
                        <td className="py-2.5 px-3 text-right font-mono-data text-[#4A4A46]">
                          {dept.slaHours}h
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-data font-semibold text-[#161816]">
                          {dept.openTotal}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-data text-[#1A3C2B]">
                          {dept.resolved}
                        </td>
                        <td className="py-2.5 pl-3 text-right font-mono-data text-[#4A4A46]">
                          {dept.resolutionRate}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Cell 4: Frequently Reported Locations (Forest Accent) */}
            <section className="bg-[#F7F7F5] p-6 sm:p-8 space-y-5">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-[#1A3C2B] shrink-0" aria-hidden="true" />
                  <span className="font-mono-data text-[10px] uppercase tracking-[0.1em] text-[#4A4A46]">
                    BENTO 04 // LOCATION CONCENTRATION
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#1A3C2B]">
                  Frequently Reported Locations
                </h3>
                <p className="text-xs text-[#4A4A46]">Top campus buildings by incident count</p>
              </div>

              <ul className="blueprint-inset divide-y divide-[#3A3A38]/15">
                {locationHotspots.map((loc, idx) => (
                  <li
                    key={loc.location}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#161816] truncate flex items-center gap-2">
                        <span className="font-mono-data text-[10px] text-[#4A4A46]">
                          0{idx + 1}
                        </span>
                        <MapPin className="w-3.5 h-3.5 text-[#1A3C2B] shrink-0" aria-hidden="true" />
                        <span className="truncate">{loc.location}</span>
                      </p>
                      <p className="font-mono-data text-[10px] text-[#4A4A46] mt-0.5 pl-6">
                        PRIMARY: {loc.topCategory.toUpperCase()} · {loc.open} OPEN
                      </p>
                    </div>
                    <span className="font-mono-data text-sm font-bold text-[#1A3C2B] shrink-0 border border-[#3A3A38]/20 bg-[#F7F7F5] px-2.5 py-0.5 rounded-[2px]">
                      {loc.total}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Priority Queue & Operational Activity Matrix */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-px bg-[#3A3A38]/20 border border-[#3A3A38]/20">
            <section className="bg-[#F7F7F5] p-6 sm:p-8 space-y-4 lg:col-span-2">
              <div className="flex items-center justify-between border-b border-[#3A3A38]/20 pb-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#1A3C2B]">Priority Issue Queue</h3>
                  <p className="text-xs text-[#4A4A46]">
                    Click any issue to inspect triage details or update status
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('issues')}
                  className="font-mono-data text-[10px] uppercase tracking-[0.1em] font-semibold text-[#1A3C2B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="divide-y divide-[#3A3A38]/15 border border-[#3A3A38]/20 bg-[#FFFFFF]">
                {[...filteredIssues]
                  .sort((a, b) => b.priorityScore - a.priorityScore)
                  .slice(0, 5)
                  .map((issue) => (
                    <button
                      key={issue.id}
                      type="button"
                      onClick={() => onSelectIssue(issue)}
                      className="w-full text-left py-3.5 px-4 hover:bg-[#F7F7F5] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[10px] text-[#4A4A46]">
                          <span className="font-mono-data font-semibold text-[#1A3C2B]">{issue.id}</span>
                          <span aria-hidden="true">/</span>
                          <DataOriginLabel origin={issue.dataOrigin} />
                          <span aria-hidden="true">/</span>
                          <span className="font-mono-data">{issue.location}</span>
                        </div>
                        <p className="text-sm font-semibold text-[#161816] truncate">{issue.title}</p>
                      </div>
                      <div className="flex items-center gap-4 shrink-0">
                        <PriorityLabel priority={issue.priority} score={issue.priorityScore} />
                        <StatusLabel status={issue.status} />
                      </div>
                    </button>
                  ))}
              </div>
            </section>

            <section className="bg-[#F7F7F5] p-6 sm:p-8 space-y-4">
              <div className="border-b border-[#3A3A38]/20 pb-3">
                <h3 className="font-display text-lg font-bold text-[#1A3C2B]">
                  Recent Operational Activity
                </h3>
                <p className="text-xs text-[#4A4A46]">Latest audit events persisted in Firestore</p>
              </div>

              {history.length === 0 ? (
                <p className="font-mono-data text-xs text-[#4A4A46]">
                  No recent operational history logged.
                </p>
              ) : (
                <div className="space-y-3">
                  {latestHighlightLog && (
                    <MonospacedNoteCard
                      quote={latestHighlightLog.note}
                      author={latestHighlightLog.actorLabel || 'Campus Operations'}
                      role={`${latestHighlightLog.action} · ${latestHighlightLog.issueId}`}
                      initials="OP"
                      accentColor="#1A3C2B"
                    />
                  )}
                  <ul className="blueprint-inset divide-y divide-[#3A3A38]/15">
                    {history.slice(1, 5).map((entry) => (
                      <li key={entry.id} className="text-xs px-3.5 py-2.5 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-data text-[10px] uppercase tracking-[0.06em] font-semibold text-[#1A3C2B]">
                            {entry.action}
                          </span>
                          <span className="font-mono-data text-[10px] text-[#4A4A46] inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" aria-hidden="true" />
                            {new Date(entry.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-[#4A4A46] line-clamp-2">{entry.note}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
