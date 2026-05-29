import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";
import {
  Users, UserCog, Activity, PhoneCall, TrendingUp, Megaphone, Stethoscope,
  ArrowUpRight, ArrowDownRight, Cloud, ChevronDown,
} from "lucide-react";
import {
  STATES, kpiByState, campaigns, leadSources, funnel, dailyContact,
  diseases, nurses, topCities, onTreatment,
} from "./mockData";
import { slugify } from "./reportData";

const PIE_COLORS = ["#1e6ad6", "#2c8df0", "#5cb1ff", "#9bd0ff", "#cfe6ff"];

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Active:  "bg-emerald-100 text-emerald-700 ring-emerald-200",
    Paused:  "bg-amber-100 text-amber-700 ring-amber-200",
    Ended:   "bg-muted text-muted-foreground ring-border",
    Online:  "bg-emerald-100 text-emerald-700 ring-emerald-200",
    Away:    "bg-amber-100 text-amber-700 ring-amber-200",
    Offline: "bg-muted text-muted-foreground ring-border",
    Mild:    "bg-sky-100 text-sky-700 ring-sky-200",
    Moderate:"bg-amber-100 text-amber-700 ring-amber-200",
    Severe:  "bg-rose-100 text-rose-700 ring-rose-200",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${map[status] ?? "bg-muted text-muted-foreground ring-border"}`}>
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-lg border border-border bg-card shadow-sm ${className}`}>
      {children}
    </div>
  );
}

function CardHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between border-b border-border px-5 py-3">
      <div>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

type KpiTo = "managers" | "nurses" | "pipeline" | "contacted" | "conversion" | "campaigns" | "treatment";
const KPI_PATH: Record<KpiTo, string> = {
  managers: "/state/$state/managers",
  nurses: "/state/$state/nurses",
  pipeline: "/state/$state/pipeline",
  contacted: "/state/$state/contacted",
  conversion: "/state/$state/conversion",
  campaigns: "/state/$state/campaigns",
  treatment: "/state/$state/treatment",
};

function Kpi({
  icon: Icon, label, value, accent, to, stateSlug,
}: {
  icon: React.ElementType; label: string; value: string | number; accent?: string;
  to: KpiTo; stateSlug: string;
}) {
  return (
    <Link
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      to={KPI_PATH[to] as any}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      params={{ state: stateSlug } as any}
      className="block focus:outline-none focus:ring-2 focus:ring-ring rounded-lg"
    >
      <Card className="p-4 transition hover:shadow-md hover:border-primary/40 cursor-pointer">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wide text-muted-foreground">{label}</span>
          <span className={`flex size-8 items-center justify-center rounded-md ${accent ?? "bg-primary/10 text-primary"}`}>
            <Icon className="size-4" />
          </span>
        </div>
        <div className="mt-3 text-2xl font-semibold text-foreground tabular-nums">{value}</div>
      </Card>
    </Link>
  );
}

export function Dashboard() {
  const [state, setState] = useState<string>("California");
  const k = kpiByState[state];
  const stateSlug = slugify(state);

  const fmt = (n: number) => n.toLocaleString();
  const maxFunnel = funnel[0].value;
  const funnelRows = useMemo(() =>
    funnel.map((s, i) => {
      const prev = i === 0 ? null : funnel[i - 1].value;
      const drop = prev ? (((prev - s.value) / prev) * 100).toFixed(1) : null;
      const widthPct = (s.value / maxFunnel) * 100;
      return { ...s, drop, widthPct };
    }),
  [maxFunnel]);

  const maxCity = Math.max(...topCities.map((c) => c.patients));

  return (
    <div className="min-h-screen bg-background">
      {/* Salesforce-style top bar */}
      <header className="border-b border-border bg-[#0b5cab]">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-2.5">
          <div className="flex items-center gap-2 text-white">
            <Cloud className="size-5" />
            <span className="text-sm font-semibold tracking-tight">CareCloud</span>
            <span className="ml-3 text-xs text-white/70">Clinical Outreach</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-white/80">
            <span>State Manager</span>
            <div className="size-7 rounded-full bg-white/20 ring-1 ring-white/30" />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] px-6 py-6">
        {/* State selector + header */}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">State</div>
            <div className="relative mt-1">
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="appearance-none rounded-md border border-input bg-card pl-3 pr-10 py-2 text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
              {state} Dashboard <span className="text-muted-foreground font-normal">— State Manager View</span>
            </h1>
          </div>
          <div className="text-xs text-muted-foreground">
            Last updated: {new Date().toLocaleString()}
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
          <Kpi stateSlug={stateSlug} to="managers"  icon={UserCog}    label="Managers"         value={k.managers} />
          <Kpi stateSlug={stateSlug} to="nurses"    icon={Stethoscope} label="Nurses"          value={k.nurses} />
          <Kpi stateSlug={stateSlug} to="pipeline"  icon={Users}      label="Pipeline"         value={fmt(k.pipeline)} />
          <Kpi stateSlug={stateSlug} to="contacted" icon={PhoneCall}  label="Contacted Today"  value={k.contactedToday} />
          <Kpi stateSlug={stateSlug} to="conversion" icon={TrendingUp} label="Conversion"      value={k.conversion} accent="bg-emerald-100 text-emerald-700" />
          <Kpi stateSlug={stateSlug} to="campaigns" icon={Megaphone}  label="Active Campaigns" value={k.campaigns} />
          <Kpi stateSlug={stateSlug} to="treatment" icon={Activity}   label="On Treatment"     value={k.onTreatment} accent="bg-sky-100 text-sky-700" />
        </div>

        {/* TOP ROW */}
        <div className="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader title="Campaign Performance" subtitle="All active and recent campaigns in this state" />
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-secondary/60 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium">Campaign</th>
                    <th className="px-4 py-2 text-left font-medium">Platform</th>
                    <th className="px-4 py-2 text-right font-medium">Reach</th>
                    <th className="px-4 py-2 text-right font-medium">Leads</th>
                    <th className="px-4 py-2 text-right font-medium">Cost</th>
                    <th className="px-4 py-2 text-right font-medium">CPL</th>
                    <th className="px-4 py-2 text-right font-medium">Conv.</th>
                    <th className="px-4 py-2 text-left font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map((c) => (
                    <tr key={c.name} className="border-t border-border hover:bg-secondary/40">
                      <td className="px-4 py-2.5 font-medium text-foreground">{c.name}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{c.platform}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{fmt(c.reach)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{fmt(c.leads)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">${fmt(c.cost)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">${c.cpl.toFixed(2)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{c.conv}</td>
                      <td className="px-4 py-2.5"><StatusBadge status={c.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <CardHeader title="Lead Source Breakdown" subtitle={`Distribution across channels in ${state}`} />
            <div className="h-[280px] p-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={leadSources} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
                    {leadSources.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => `${v}%`} />
                  <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* MIDDLE ROW */}
        <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
          <Card>
            <CardHeader title="Patient Conversion Funnel" subtitle="Drop-off between each stage" />
            <div className="space-y-2 p-5">
              {funnelRows.map((s, i) => (
                <div key={s.stage}>
                  {s.drop && (
                    <div className="my-1 flex items-center justify-end gap-1 text-xs font-medium text-rose-600">
                      <ArrowDownRight className="size-3" />
                      <span>-{s.drop}% drop-off</span>
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    <div className="w-36 shrink-0 text-xs font-medium text-muted-foreground">
                      Stage {i + 1}: {s.stage}
                    </div>
                    <div className="relative h-9 flex-1 rounded-sm bg-secondary">
                      <div
                        className="flex h-full items-center justify-end rounded-sm bg-gradient-to-r from-[#1e6ad6] to-[#5cb1ff] px-3 text-xs font-semibold text-white shadow-sm transition-all"
                        style={{ width: `${Math.max(s.widthPct, 5)}%` }}
                      >
                        {fmt(s.value)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Daily Outreach — Last 30 Days" subtitle="Patients contacted vs. responded" />
            <div className="h-[340px] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyContact} margin={{ top: 10, right: 12, bottom: 0, left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.92 0.02 240)" />
                  <XAxis dataKey="day" tick={{ fontSize: 10 }} interval={3} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="contacted" fill="#1e6ad6" name="Contacted" radius={[2,2,0,0]} />
                  <Bar dataKey="responded" fill="#5cb1ff" name="Responded" radius={[2,2,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* BOTTOM ROW */}
        <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
          <Card>
            <CardHeader title="Therapeutic Area Breakdown" />
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-secondary/60 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium">Disease</th>
                    <th className="px-4 py-2 text-right font-medium">Patients</th>
                    <th className="px-4 py-2 text-left font-medium">Severity</th>
                    <th className="px-4 py-2 text-right font-medium">Conv.</th>
                    <th className="px-4 py-2 text-right font-medium">Sites</th>
                  </tr>
                </thead>
                <tbody>
                  {diseases.map((d) => (
                    <tr key={d.disease} className="border-t border-border hover:bg-secondary/40">
                      <td className="px-4 py-2.5 font-medium">{d.disease}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{fmt(d.patients)}</td>
                      <td className="px-4 py-2.5"><StatusBadge status={d.severity} /></td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{d.conversion}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{d.sites}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <CardHeader title="Nurse Performance" subtitle={`Nurses operating in ${state}`} />
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-secondary/60 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium">Nurse</th>
                    <th className="px-4 py-2 text-right font-medium">Assigned</th>
                    <th className="px-4 py-2 text-right font-medium">Today</th>
                    <th className="px-4 py-2 text-right font-medium">Conv.</th>
                    <th className="px-4 py-2 text-left font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {nurses.map((n) => (
                    <tr key={n.name} className="border-t border-border hover:bg-secondary/40">
                      <td className="px-4 py-2.5 font-medium">{n.name}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{n.assigned}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{n.today}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{n.conv}</td>
                      <td className="px-4 py-2.5"><StatusBadge status={n.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <CardHeader title="Top Cities by Patient Volume" />
            <div className="space-y-3 p-5">
              {topCities.map((c) => (
                <div key={c.city}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">{c.city}</span>
                    <span className="tabular-nums text-muted-foreground">{fmt(c.patients)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#1e6ad6] to-[#5cb1ff]"
                      style={{ width: `${(c.patients / maxCity) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Currently on Treatment" subtitle="Patient count by disease (30-day trend)" />
            <div className="divide-y divide-border">
              {onTreatment.map((t) => (
                <div key={t.disease} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <div className="text-sm font-medium text-foreground">{t.disease}</div>
                    <div className="text-xs text-muted-foreground">{t.patients} patients</div>
                  </div>
                  <div className={`flex items-center gap-1 text-sm font-semibold ${t.trend === "up" ? "text-emerald-600" : "text-rose-600"}`}>
                    {t.trend === "up" ? <ArrowUpRight className="size-4" /> : <ArrowDownRight className="size-4" />}
                    {t.change}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}