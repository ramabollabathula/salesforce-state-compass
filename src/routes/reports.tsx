import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft, Cloud, Download, FileText, FileSpreadsheet, RefreshCw, Calendar,
  UserCog, Stethoscope, Users, PhoneCall, TrendingUp, Megaphone, Activity,
  Search, ArrowUpDown, ArrowUp, ArrowDown, Sparkles, MapPin, Trophy, AlertTriangle,
  ChevronLeft, ChevronRight,
} from "lucide-react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line,
  FunnelChart, Funnel, LabelList,
} from "recharts";
import {
  STATES, kpiByState, campaigns, leadSources, funnel, dailyContact,
  diseases, nurses, topCities, onTreatment,
} from "@/components/dashboard/mockData";

export const Route = createFileRoute("/reports")({
  component: ReportsPage,
  head: () => ({
    meta: [
      { title: "State Reports Center — CareCloud" },
      { name: "description", content: "Comprehensive performance reports and operational analytics for the selected state." },
    ],
  }),
});

const fmt = (n: number) => n.toLocaleString("en-IN");
const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
const PIE = ["#1e6ad6", "#2c8df0", "#5cb1ff", "#9bd0ff", "#0b5cab", "#cfe6ff"];

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-lg border border-border bg-card shadow-sm ${className}`}>{children}</div>;
}
function SectionHeader({ n, title, sub }: { n: number; title: string; sub?: string }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0b5cab]">Section {n}</div>
        <h2 className="text-lg font-semibold tracking-tight text-foreground">{title}</h2>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </div>
    </div>
  );
}
function Kpi({ icon: Icon, label, value, sub, accent }: { icon: React.ElementType; label: string; value: string | number; sub?: React.ReactNode; accent?: string }) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <span className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</span>
        <span className={`flex size-7 items-center justify-center rounded-md ${accent ?? "bg-primary/10 text-primary"}`}>
          <Icon className="size-3.5" />
        </span>
      </div>
      <div className="mt-2 text-xl font-semibold text-foreground tabular-nums">{value}</div>
      {sub && <div className="mt-1 text-[11px] text-muted-foreground">{sub}</div>}
    </Card>
  );
}
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Active: "bg-emerald-100 text-emerald-700 ring-emerald-200",
    Paused: "bg-amber-100 text-amber-700 ring-amber-200",
    Ended: "bg-muted text-muted-foreground ring-border",
    Online: "bg-emerald-100 text-emerald-700 ring-emerald-200",
    Away: "bg-amber-100 text-amber-700 ring-amber-200",
    Offline: "bg-muted text-muted-foreground ring-border",
    Mild: "bg-sky-100 text-sky-700 ring-sky-200",
    Moderate: "bg-amber-100 text-amber-700 ring-amber-200",
    Severe: "bg-rose-100 text-rose-700 ring-rose-200",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${map[status] ?? "bg-muted text-muted-foreground ring-border"}`}>
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}

// Mock data extensions
const REGIONS = ["North", "South", "East", "West", "Central"];
const managers = Array.from({ length: 14 }, (_, i) => {
  const names = ["Rajesh Sharma","Priya Iyer","Amit Verma","Sneha Reddy","Vikram Singh","Anita Desai","Rohit Kapoor","Meera Nair","Arjun Mehta","Kavita Joshi","Sanjay Gupta","Deepa Rao","Karan Malhotra","Pooja Bhatt"];
  const pm = 800 + Math.round(Math.random() * 1400);
  const conv = Math.round(pm * (0.05 + Math.random() * 0.07));
  return {
    name: names[i], region: REGIONS[i % REGIONS.length],
    patients: pm, nurses: 4 + Math.round(Math.random() * 10),
    contacted: Math.round(pm * (0.3 + Math.random() * 0.3)),
    conversions: conv, convRate: ((conv / pm) * 100).toFixed(1) + "%",
    campaigns: 2 + Math.round(Math.random() * 6),
    score: 60 + Math.round(Math.random() * 40),
    status: ["Active","Active","Active","Away","Offline"][i % 5],
  };
});

const contactDaily = Array.from({ length: 14 }, (_, i) => {
  const d = new Date(); d.setDate(d.getDate() - (13 - i));
  const assigned = 380 + Math.round(Math.random() * 80);
  const contacted = Math.round(assigned * (0.7 + Math.random() * 0.2));
  const reached = Math.round(contacted * (0.55 + Math.random() * 0.2));
  const interested = Math.round(reached * (0.35 + Math.random() * 0.15));
  return {
    date: `${d.getDate()}/${d.getMonth() + 1}`,
    assigned, contacted, reached,
    noResponse: contacted - reached,
    interested, followUp: Math.round(reached * (0.25 + Math.random() * 0.15)),
  };
});

const monthlyConv = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((m, i) => ({
  month: m, top: 28 + i * 0.6 + Math.random() * 3, mid: 14 + i * 0.4 + Math.random() * 2,
  bottom: 6 + i * 0.2 + Math.random() * 1.5, enrolled: 40 + i * 6 + Math.round(Math.random() * 20),
}));

const platformPerf = [
  { platform: "Meta", leads: 2800, roi: 3.2 },
  { platform: "Google", leads: 1820, roi: 2.6 },
  { platform: "Email", leads: 1260, roi: 4.1 },
  { platform: "Referral", leads: 612, roi: 5.4 },
  { platform: "Organic", leads: 380, roi: 6.0 },
];

const leadSourceDetail = [
  { source: "Meta Ads", leads: 2800, qualified: 1120, conv: "9.2%", cpl: 10.1 },
  { source: "Google Ads", leads: 1820, qualified: 720, conv: "7.4%", cpl: 15.6 },
  { source: "Referral", leads: 612, qualified: 410, conv: "12.1%", cpl: 2.9 },
  { source: "Website", leads: 540, qualified: 260, conv: "8.0%", cpl: 0 },
  { source: "Email", leads: 1260, qualified: 480, conv: "6.8%", cpl: 5.7 },
  { source: "Partner Network", leads: 320, qualified: 190, conv: "10.4%", cpl: 4.2 },
];

function ReportsPage() {
  const [state, setState] = useState<string>(STATES[0]);
  const [range, setRange] = useState("Last 30 days");
  const [mgrSearch, setMgrSearch] = useState("");
  const [mgrSort, setMgrSort] = useState<{ key: keyof typeof managers[number]; dir: "asc" | "desc" }>({ key: "score", dir: "desc" });
  const [mgrPage, setMgrPage] = useState(1);
  const perPage = 6;
  const k = kpiByState[state];

  const sortedMgrs = useMemo(() => {
    const filtered = managers.filter(m =>
      m.name.toLowerCase().includes(mgrSearch.toLowerCase()) ||
      m.region.toLowerCase().includes(mgrSearch.toLowerCase())
    );
    return [...filtered].sort((a, b) => {
      const av = a[mgrSort.key], bv = b[mgrSort.key];
      const an = typeof av === "string" ? parseFloat(av) || av : av;
      const bn = typeof bv === "string" ? parseFloat(bv) || bv : bv;
      if (an < bn) return mgrSort.dir === "asc" ? -1 : 1;
      if (an > bn) return mgrSort.dir === "asc" ? 1 : -1;
      return 0;
    });
  }, [mgrSearch, mgrSort]);
  const mgrPages = Math.max(1, Math.ceil(sortedMgrs.length / perPage));
  const mgrSlice = sortedMgrs.slice((mgrPage - 1) * perPage, mgrPage * perPage);
  const topMgrs = [...managers].sort((a, b) => b.score - a.score).slice(0, 10);

  const exportCSV = () => {
    const rows = [["State","Managers","Nurses","Pipeline","Contacted Today","Conversion","Campaigns","On Treatment"]];
    STATES.forEach(s => {
      const x = kpiByState[s];
      rows.push([s, String(x.managers), String(x.nurses), String(x.pipeline), String(x.contactedToday), x.conversion, String(x.campaigns), String(x.onTreatment)]);
    });
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${state}-report.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const funnelWithDelta = funnel.map((f, i) => {
    const prev = i > 0 ? funnel[i - 1].value : f.value;
    const conv = i === 0 ? 100 : (f.value / funnel[0].value) * 100;
    const drop = i === 0 ? 0 : ((prev - f.value) / prev) * 100;
    return { ...f, conv: conv.toFixed(2), drop: drop.toFixed(1) };
  });
  const funnelEfficiency = ((funnel[funnel.length - 1].value / funnel[0].value) * 100).toFixed(3) + "%";

  const bestState = [...STATES].sort((a, b) => parseFloat(kpiByState[b].conversion) - parseFloat(kpiByState[a].conversion))[0];
  const worstState = [...STATES].sort((a, b) => parseFloat(kpiByState[a].conversion) - parseFloat(kpiByState[b].conversion))[0];
  const avgConv = (STATES.reduce((s, x) => s + parseFloat(kpiByState[x].conversion), 0) / STATES.length).toFixed(1) + "%";
  const bestNurse = [...nurses].sort((a, b) => parseFloat(b.conv) - parseFloat(a.conv))[0];
  const mostActiveNurse = [...nurses].sort((a, b) => b.today - a.today)[0];
  const bestCampaign = [...campaigns].sort((a, b) => parseFloat(b.conv) - parseFloat(a.conv))[0];
  const bestMgr = [...managers].sort((a, b) => b.score - a.score)[0];
  const bestDisease = [...diseases].sort((a, b) => parseFloat(b.conversion) - parseFloat(a.conversion))[0];

  return (
    <div className="min-h-screen bg-background">
      {/* Top brand bar */}
      <header className="border-b border-border bg-[#0b5cab]">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-2.5">
          <div className="flex items-center gap-2 text-white">
            <Cloud className="size-5" />
            <span className="text-sm font-semibold tracking-tight">CareCloud</span>
            <span className="ml-3 text-xs text-white/70">Reports Center</span>
          </div>
          <Link to="/" className="inline-flex items-center gap-1.5 rounded-md bg-white/15 px-3 py-1.5 text-xs font-medium text-white ring-1 ring-white/25 hover:bg-white/25">
            <ArrowLeft className="size-3.5" /> Back to Dashboard
          </Link>
        </div>
      </header>

      {/* Controls bar */}
      <div className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-3 px-6 py-3">
          <div className="flex items-center gap-2">
            <label className="text-[11px] font-medium uppercase text-muted-foreground">State</label>
            <div className="relative">
              <select value={state} onChange={e => setState(e.target.value)}
                className="appearance-none rounded-md border border-input bg-background px-3 py-1.5 pr-8 text-sm font-medium text-foreground shadow-sm focus:outline-none focus:ring-2 focus:ring-primary">
                {STATES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="size-3.5 text-muted-foreground" />
            <select value={range} onChange={e => setRange(e.target.value)}
              className="rounded-md border border-input bg-background px-3 py-1.5 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary">
              {["Today","Last 7 days","Last 30 days","Last 90 days","Year to date"].map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-md border border-input bg-card px-3 py-1.5 text-xs font-medium hover:bg-secondary">
              <FileText className="size-3.5" /> PDF
            </button>
            <button onClick={exportCSV} className="inline-flex items-center gap-1.5 rounded-md border border-input bg-card px-3 py-1.5 text-xs font-medium hover:bg-secondary">
              <FileSpreadsheet className="size-3.5" /> Excel
            </button>
            <button onClick={exportCSV} className="inline-flex items-center gap-1.5 rounded-md border border-input bg-card px-3 py-1.5 text-xs font-medium hover:bg-secondary">
              <Download className="size-3.5" /> CSV
            </button>
            <button onClick={() => window.location.reload()} className="inline-flex items-center gap-1.5 rounded-md bg-[#0b5cab] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0a4f93]">
              <RefreshCw className="size-3.5" /> Refresh
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1600px] px-6 py-6 space-y-10">
        {/* Title */}
        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-[#0b5cab]">Reports Center</div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{state} Reports Center</h1>
          <p className="text-sm text-muted-foreground">Comprehensive performance reports and operational analytics for the selected state.</p>
        </div>

        {/* SECTION 1 — Executive Summary */}
        <section>
          <SectionHeader n={1} title="Executive Summary Report" sub={`Key performance indicators for ${state} • ${range}`} />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4">
            <Kpi icon={UserCog} label="Managers in State" value={k.managers}
              sub={<>Active: <b>{k.managers - 2}</b> · New: <b>2</b> · <span className="text-emerald-600">+8.4%</span></>} />
            <Kpi icon={Stethoscope} label="Nurses in State" value={k.nurses}
              sub={<>Active: <b>{Math.round(k.nurses * 0.9)}</b> · Contacting: <b>{Math.round(k.nurses * 0.7)}</b> · <span className="text-emerald-600">+6.1%</span></>} />
            <Kpi icon={Users} label="Patients in Pipeline" value={fmt(k.pipeline)}
              sub={<>New: <b>{fmt(Math.round(k.pipeline * 0.18))}</b> · Qualified: <b>{fmt(Math.round(k.pipeline * 0.35))}</b> · <span className="text-emerald-600">+11.2%</span></>} />
            <Kpi icon={PhoneCall} label="Contacted Today" value={fmt(k.contactedToday)}
              sub={<>Reached: <b>{Math.round(k.contactedToday * 0.62)}</b> · Follow-up: <b>{Math.round(k.contactedToday * 0.24)}</b> · Success <b>62%</b></>} />
            <Kpi icon={TrendingUp} label="Conversion Performance" value={k.conversion} accent="bg-emerald-100 text-emerald-700"
              sub={<>Top <b>28%</b> · Mid <b>14%</b> · Bottom <b>6%</b></>} />
            <Kpi icon={Megaphone} label="Active Campaigns" value={k.campaigns}
              sub={<>Top: <b>{bestCampaign.name}</b> · Leads: <b>{fmt(bestCampaign.leads)}</b> · ROI <b>3.4x</b></>} />
            <Kpi icon={Activity} label="Currently On Treatment" value={fmt(k.onTreatment)} accent="bg-sky-100 text-sky-700"
              sub={<>New: <b>{Math.round(k.onTreatment * 0.12)}</b> · Completed: <b>{Math.round(k.onTreatment * 0.08)}</b> · Drop-off: <b>{Math.round(k.onTreatment * 0.04)}</b></>} />
            <Kpi icon={Trophy} label="Overall Enrollment Rate" value="4.2%" accent="bg-amber-100 text-amber-700"
              sub={<>vs last month <span className="text-emerald-600">+0.6 pp</span></>} />
          </div>
        </section>

        {/* SECTION 2 — Manager Performance */}
        <section>
          <SectionHeader n={2} title="Manager Performance Report" />
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2 p-4">
              <div className="mb-3 flex items-center gap-2">
                <div className="relative flex-1 max-w-xs">
                  <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <input value={mgrSearch} onChange={e => { setMgrSearch(e.target.value); setMgrPage(1); }} placeholder="Search managers…"
                    className="w-full rounded-md border border-input bg-background pl-8 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <button onClick={exportCSV} className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-input px-2.5 py-1.5 text-xs hover:bg-secondary">
                  <Download className="size-3.5" /> Export
                </button>
              </div>
              <div className="overflow-x-auto rounded border border-border">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 z-10 bg-secondary/70 text-[11px] uppercase text-muted-foreground">
                    <tr>
                      {([
                        ["name","Manager"],["region","Region"],["patients","Patients"],["nurses","Nurses"],
                        ["contacted","Contacted"],["conversions","Conv."],["convRate","Conv. Rate"],
                        ["campaigns","Campaigns"],["score","Score"],["status","Status"],
                      ] as const).map(([key, lbl]) => (
                        <th key={key} className="px-3 py-2 text-left font-medium">
                          <button onClick={() => setMgrSort(s => ({ key: key as never, dir: s.key === key && s.dir === "desc" ? "asc" : "desc" }))}
                            className="inline-flex items-center gap-1 hover:text-foreground">
                            {lbl}
                            {mgrSort.key === key ? (mgrSort.dir === "asc" ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />) : <ArrowUpDown className="size-3 opacity-40" />}
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {mgrSlice.map(m => (
                      <tr key={m.name} className="border-t border-border hover:bg-secondary/40">
                        <td className="px-3 py-2 font-medium">{m.name}</td>
                        <td className="px-3 py-2">{m.region}</td>
                        <td className="px-3 py-2 tabular-nums">{fmt(m.patients)}</td>
                        <td className="px-3 py-2 tabular-nums">{m.nurses}</td>
                        <td className="px-3 py-2 tabular-nums">{fmt(m.contacted)}</td>
                        <td className="px-3 py-2 tabular-nums">{fmt(m.conversions)}</td>
                        <td className="px-3 py-2 tabular-nums">{m.convRate}</td>
                        <td className="px-3 py-2 tabular-nums">{m.campaigns}</td>
                        <td className="px-3 py-2 tabular-nums">{m.score}</td>
                        <td className="px-3 py-2"><StatusBadge status={m.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span>Page {mgrPage} of {mgrPages} • {sortedMgrs.length} managers</span>
                <div className="flex gap-1">
                  <button disabled={mgrPage === 1} onClick={() => setMgrPage(p => p - 1)} className="rounded border border-input p-1 disabled:opacity-40 hover:bg-secondary">
                    <ChevronLeft className="size-3.5" />
                  </button>
                  <button disabled={mgrPage === mgrPages} onClick={() => setMgrPage(p => p + 1)} className="rounded border border-input p-1 disabled:opacity-40 hover:bg-secondary">
                    <ChevronRight className="size-3.5" />
                  </button>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <h3 className="mb-2 text-sm font-semibold">Top 10 Managers by Score</h3>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={topMgrs} layout="vertical" margin={{ left: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5edf7" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={100} />
                  <Tooltip />
                  <Bar dataKey="score" fill="#1e6ad6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>
        </section>

        {/* SECTION 3 — Nurse Performance */}
        <section>
          <SectionHeader n={3} title="Nurse Performance Report" />
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2 overflow-hidden">
              <div className="border-b border-border px-4 py-2.5 text-sm font-semibold">Nurses</div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-secondary/70 text-[11px] uppercase text-muted-foreground">
                    <tr>
                      {["Nurse","City","Assigned","Contacted Today","Follow-Ups","Enrollments","Conv. Rate","Status"].map(h =>
                        <th key={h} className="px-3 py-2 text-left font-medium">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {nurses.map((n, i) => (
                      <tr key={n.name} className="border-t border-border hover:bg-secondary/40">
                        <td className="px-3 py-2 font-medium">{n.name}</td>
                        <td className="px-3 py-2">{topCities[i % topCities.length].city}</td>
                        <td className="px-3 py-2 tabular-nums">{n.assigned}</td>
                        <td className="px-3 py-2 tabular-nums">{n.today}</td>
                        <td className="px-3 py-2 tabular-nums">{Math.round(n.today * 0.4)}</td>
                        <td className="px-3 py-2 tabular-nums">{Math.round(n.today * 0.25)}</td>
                        <td className="px-3 py-2 tabular-nums">{n.conv}</td>
                        <td className="px-3 py-2"><StatusBadge status={n.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            <div className="space-y-4">
              <Card className="p-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground"><Trophy className="size-3.5 text-amber-500" /> Best Performer</div>
                <div className="mt-1 text-base font-semibold">{bestNurse.name}</div>
                <div className="text-xs text-muted-foreground">{bestNurse.conv} conversion · {bestNurse.assigned} assigned</div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground"><Activity className="size-3.5 text-[#1e6ad6]" /> Most Active</div>
                <div className="mt-1 text-base font-semibold">{mostActiveNurse.name}</div>
                <div className="text-xs text-muted-foreground">{mostActiveNurse.today} contacted today</div>
              </Card>
              <Card className="p-3">
                <h4 className="px-1 pb-1 text-xs font-semibold">Top Nurses by Conversion</h4>
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={[...nurses].sort((a, b) => parseFloat(b.conv) - parseFloat(a.conv)).slice(0, 5)}>
                    <XAxis dataKey="name" tick={{ fontSize: 9 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey={(d: { conv: string }) => parseFloat(d.conv)} fill="#2c8df0" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </div>
          </div>
          <Card className="mt-4 p-4">
            <h3 className="mb-2 text-sm font-semibold">Daily Contact Activity (Last 30 days)</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={dailyContact}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5edf7" />
                <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="contacted" stroke="#1e6ad6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="responded" stroke="#5cb1ff" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </section>

        {/* SECTION 4 — Patient Pipeline */}
        <section>
          <SectionHeader n={4} title="Patient Pipeline Report" sub={`Funnel efficiency: ${funnelEfficiency}`} />
          <Card className="p-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <ResponsiveContainer width="100%" height={340}>
                  <FunnelChart>
                    <Tooltip />
                    <Funnel dataKey="value" data={funnel} isAnimationActive>
                      {funnel.map((_, i) => <Cell key={i} fill={PIE[i % PIE.length]} />)}
                      <LabelList position="right" dataKey="stage" fill="#0b1d33" stroke="none" fontSize={11} />
                    </Funnel>
                  </FunnelChart>
                </ResponsiveContainer>
              </div>
              <div className="overflow-x-auto rounded border border-border">
                <table className="w-full text-sm">
                  <thead className="bg-secondary/70 text-[11px] uppercase text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">Stage</th>
                      <th className="px-3 py-2 text-right font-medium">Count</th>
                      <th className="px-3 py-2 text-right font-medium">Conv %</th>
                      <th className="px-3 py-2 text-right font-medium">Drop-Off %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {funnelWithDelta.map(f => (
                      <tr key={f.stage} className="border-t border-border">
                        <td className="px-3 py-2 font-medium">{f.stage}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{fmt(f.value)}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{f.conv}%</td>
                        <td className="px-3 py-2 text-right tabular-nums text-rose-600">{f.drop}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Card>
        </section>

        {/* SECTION 5 — Patient Contact */}
        <section>
          <SectionHeader n={5} title="Patient Contact Report" />
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2 overflow-hidden">
              <div className="border-b border-border px-4 py-2.5 text-sm font-semibold">Daily Activity (Last 14 days)</div>
              <div className="max-h-[340px] overflow-auto">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-secondary/70 text-[11px] uppercase text-muted-foreground">
                    <tr>
                      {["Date","Assigned","Contacted","Reached","No Response","Interested","Follow-Up"].map(h =>
                        <th key={h} className="px-3 py-2 text-left font-medium">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {contactDaily.map(d => (
                      <tr key={d.date} className="border-t border-border hover:bg-secondary/40">
                        <td className="px-3 py-2 font-medium">{d.date}</td>
                        <td className="px-3 py-2 tabular-nums">{d.assigned}</td>
                        <td className="px-3 py-2 tabular-nums">{d.contacted}</td>
                        <td className="px-3 py-2 tabular-nums">{d.reached}</td>
                        <td className="px-3 py-2 tabular-nums text-muted-foreground">{d.noResponse}</td>
                        <td className="px-3 py-2 tabular-nums text-emerald-600">{d.interested}</td>
                        <td className="px-3 py-2 tabular-nums text-amber-600">{d.followUp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            <Card className="p-4">
              <h3 className="mb-2 text-sm font-semibold">Contact vs Response</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={contactDaily}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5edf7" />
                  <XAxis dataKey="date" tick={{ fontSize: 9 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="contacted" fill="#1e6ad6" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="reached" fill="#5cb1ff" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>
        </section>

        {/* SECTION 6 — Conversion */}
        <section>
          <SectionHeader n={6} title="Conversion Report" />
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="p-4">
              <h3 className="mb-2 text-sm font-semibold">Stage-wise Conversion</h3>
              <div className="space-y-3">
                {[{ l: "Top Funnel", v: 28 }, { l: "Mid Funnel", v: 14 }, { l: "Bottom Funnel", v: 6 }, { l: "Overall", v: 4.2 }].map(s => (
                  <div key={s.l}>
                    <div className="flex justify-between text-xs"><span>{s.l}</span><span className="font-medium tabular-nums">{s.v}%</span></div>
                    <div className="mt-1 h-2 rounded-full bg-secondary">
                      <div className="h-full rounded-full bg-[#1e6ad6]" style={{ width: `${Math.min(100, s.v * 3)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-1 border-t border-border pt-3 text-xs">
                <div className="flex justify-between"><span className="text-muted-foreground">Best region</span><span className="font-medium">{bestState}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Worst region</span><span className="font-medium">{worstState}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Average</span><span className="font-medium">{avgConv}</span></div>
              </div>
            </Card>
            <Card className="lg:col-span-2 p-4">
              <h3 className="mb-2 text-sm font-semibold">Monthly Conversion & Enrollment Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyConv}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5edf7" />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="top" stroke="#1e6ad6" strokeWidth={2} name="Top %" />
                  <Line type="monotone" dataKey="mid" stroke="#2c8df0" strokeWidth={2} name="Mid %" />
                  <Line type="monotone" dataKey="bottom" stroke="#5cb1ff" strokeWidth={2} name="Bottom %" />
                  <Line type="monotone" dataKey="enrolled" stroke="#0b5cab" strokeWidth={2} name="Enrollments" />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </div>
        </section>

        {/* SECTION 7 — Campaign Performance */}
        <section>
          <SectionHeader n={7} title="Campaign Performance Report" />
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-secondary/70 text-[11px] uppercase text-muted-foreground">
                  <tr>
                    {["Campaign","Platform","Budget","Spend","Reach","Leads","Qualified","CPL","CPA","Conv.","ROI","Status"].map(h =>
                      <th key={h} className="px-3 py-2 text-left font-medium">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map(c => {
                    const budget = Math.round(c.cost * 1.3);
                    const qual = Math.round(c.leads * 0.42);
                    const cpa = qual ? (c.cost / qual).toFixed(2) : "—";
                    const roi = (Math.random() * 3 + 1.8).toFixed(1) + "x";
                    return (
                      <tr key={c.name} className="border-t border-border hover:bg-secondary/40">
                        <td className="px-3 py-2 font-medium">{c.name}</td>
                        <td className="px-3 py-2">{c.platform}</td>
                        <td className="px-3 py-2 tabular-nums">{inr(budget)}</td>
                        <td className="px-3 py-2 tabular-nums">{inr(c.cost)}</td>
                        <td className="px-3 py-2 tabular-nums">{fmt(c.reach)}</td>
                        <td className="px-3 py-2 tabular-nums">{fmt(c.leads)}</td>
                        <td className="px-3 py-2 tabular-nums">{fmt(qual)}</td>
                        <td className="px-3 py-2 tabular-nums">{inr(Math.round(c.cpl))}</td>
                        <td className="px-3 py-2 tabular-nums">₹{cpa}</td>
                        <td className="px-3 py-2 tabular-nums">{c.conv}</td>
                        <td className="px-3 py-2 tabular-nums text-emerald-600">{roi}</td>
                        <td className="px-3 py-2"><StatusBadge status={c.status} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card className="p-4">
              <h3 className="mb-2 text-sm font-semibold">Leads by Platform</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={platformPerf}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5edf7" />
                  <XAxis dataKey="platform" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="leads" fill="#1e6ad6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
            <Card className="p-4">
              <h3 className="mb-2 text-sm font-semibold">ROI by Platform</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={platformPerf}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5edf7" />
                  <XAxis dataKey="platform" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="roi" fill="#2c8df0" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>
        </section>

        {/* SECTION 8 — Lead Source */}
        <section>
          <SectionHeader n={8} title="Lead Source Report" />
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="p-4">
              <h3 className="mb-2 text-sm font-semibold">Lead Sources</h3>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={leadSources} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={2}>
                    {leadSources.map((_, i) => <Cell key={i} fill={PIE[i % PIE.length]} />)}
                  </Pie>
                  <Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </Card>
            <Card className="lg:col-span-2 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-secondary/70 text-[11px] uppercase text-muted-foreground">
                    <tr>{["Source","Total Leads","Qualified","Conv %","CPL"].map(h =>
                      <th key={h} className="px-3 py-2 text-left font-medium">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {leadSourceDetail.map(s => (
                      <tr key={s.source} className="border-t border-border hover:bg-secondary/40">
                        <td className="px-3 py-2 font-medium">{s.source}</td>
                        <td className="px-3 py-2 tabular-nums">{fmt(s.leads)}</td>
                        <td className="px-3 py-2 tabular-nums">{fmt(s.qualified)}</td>
                        <td className="px-3 py-2 tabular-nums">{s.conv}</td>
                        <td className="px-3 py-2 tabular-nums">{s.cpl ? inr(s.cpl) : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </section>

        {/* SECTION 9 — Disease */}
        <section>
          <SectionHeader n={9} title="Disease / Therapeutic Report" />
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-secondary/70 text-[11px] uppercase text-muted-foreground">
                    <tr>{["Disease","Patients","Severity","Treatment Enrolled","Conv. Rate","Clinical Sites"].map(h =>
                      <th key={h} className="px-3 py-2 text-left font-medium">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {diseases.map(d => (
                      <tr key={d.disease} className="border-t border-border hover:bg-secondary/40">
                        <td className="px-3 py-2 font-medium">{d.disease}</td>
                        <td className="px-3 py-2 tabular-nums">{fmt(d.patients)}</td>
                        <td className="px-3 py-2"><StatusBadge status={d.severity} /></td>
                        <td className="px-3 py-2 tabular-nums">{fmt(Math.round(d.patients * 0.18))}</td>
                        <td className="px-3 py-2 tabular-nums">{d.conversion}</td>
                        <td className="px-3 py-2 tabular-nums">{d.sites}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            <Card className="p-4">
              <h3 className="mb-2 text-sm font-semibold">Disease Distribution</h3>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={diseases} dataKey="patients" nameKey="disease" outerRadius={90}>
                    {diseases.map((_, i) => <Cell key={i} fill={PIE[i % PIE.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </div>
          <Card className="mt-4 p-4">
            <h3 className="mb-2 text-sm font-semibold">Disease-wise Conversion</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={diseases}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5edf7" />
                <XAxis dataKey="disease" tick={{ fontSize: 9 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey={(d: { conversion: string }) => parseFloat(d.conversion)} fill="#1e6ad6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </section>

        {/* SECTION 10 — Geographic */}
        <section>
          <SectionHeader n={10} title="Geographic Report" />
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2 overflow-hidden">
              <div className="border-b border-border px-4 py-2.5 text-sm font-semibold">Top Cities</div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-secondary/70 text-[11px] uppercase text-muted-foreground">
                    <tr>{["City","Patients","Leads","Conversions","Nurses","Sites"].map(h =>
                      <th key={h} className="px-3 py-2 text-left font-medium">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {topCities.map((c, i) => (
                      <tr key={c.city} className="border-t border-border hover:bg-secondary/40">
                        <td className="px-3 py-2 font-medium"><MapPin className="inline size-3.5 text-[#1e6ad6]" /> {c.city}</td>
                        <td className="px-3 py-2 tabular-nums">{fmt(c.patients)}</td>
                        <td className="px-3 py-2 tabular-nums">{fmt(Math.round(c.patients * 0.4))}</td>
                        <td className="px-3 py-2 tabular-nums">{fmt(Math.round(c.patients * 0.06))}</td>
                        <td className="px-3 py-2 tabular-nums">{4 + i}</td>
                        <td className="px-3 py-2 tabular-nums">{2 + (i % 4)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            <Card className="p-4">
              <h3 className="mb-2 text-sm font-semibold">Top Cities by Patient Volume</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={topCities} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5edf7" />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis dataKey="city" type="category" tick={{ fontSize: 10 }} width={80} />
                  <Tooltip />
                  <Bar dataKey="patients" fill="#1e6ad6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>
        </section>

        {/* SECTION 11 — Treatment */}
        <section>
          <SectionHeader n={11} title="Treatment Report" sub="Patients currently on treatment, with monthly movement" />
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-secondary/70 text-[11px] uppercase text-muted-foreground">
                    <tr>{["Disease","Active","New This Month","Completed","Drop-Off","Trend"].map(h =>
                      <th key={h} className="px-3 py-2 text-left font-medium">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {onTreatment.map(t => (
                      <tr key={t.disease} className="border-t border-border hover:bg-secondary/40">
                        <td className="px-3 py-2 font-medium">{t.disease}</td>
                        <td className="px-3 py-2 tabular-nums">{t.patients}</td>
                        <td className="px-3 py-2 tabular-nums">{Math.round(t.patients * 0.12)}</td>
                        <td className="px-3 py-2 tabular-nums">{Math.round(t.patients * 0.08)}</td>
                        <td className="px-3 py-2 tabular-nums">{Math.round(t.patients * 0.04)}</td>
                        <td className="px-3 py-2">
                          <span className={`inline-flex items-center gap-1 text-xs font-medium ${t.trend === "up" ? "text-emerald-600" : "text-rose-600"}`}>
                            {t.trend === "up" ? "↑" : "↓"} {t.change}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            <Card className="p-4">
              <h3 className="mb-2 text-sm font-semibold">Treatment Distribution</h3>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={onTreatment} dataKey="patients" nameKey="disease" outerRadius={90}>
                    {onTreatment.map((_, i) => <Cell key={i} fill={PIE[i % PIE.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </div>
        </section>

        {/* SECTION 12 — Insights */}
        <section>
          <SectionHeader n={12} title="Report Insights" sub="AI-style executive recommendations" />
          <Card className="overflow-hidden bg-gradient-to-br from-[#0b5cab] to-[#1e6ad6] text-white">
            <div className="flex items-center gap-2 border-b border-white/15 px-5 py-3">
              <Sparkles className="size-4" />
              <h3 className="text-sm font-semibold">Executive Insights — {state}</h3>
            </div>
            <div className="grid gap-3 p-5 md:grid-cols-2 lg:grid-cols-3">
              {[
                { l: "Best Performing Campaign", v: bestCampaign.name, d: `${bestCampaign.conv} conversion, ${fmt(bestCampaign.leads)} leads` },
                { l: "Best Performing Region", v: bestState, d: `${kpiByState[bestState].conversion} conversion` },
                { l: "Best Performing Manager", v: bestMgr.name, d: `Score ${bestMgr.score}, ${bestMgr.convRate} conv.` },
                { l: "Highest Conversion Disease", v: bestDisease.disease, d: `${bestDisease.conversion} conversion · ${bestDisease.sites} sites` },
                { l: "Largest Patient Source", v: "Meta Ads", d: "38% of total inbound leads" },
                { l: "Areas Requiring Attention", v: worstState, d: `Only ${kpiByState[worstState].conversion} — review nurse capacity`, alert: true },
              ].map(i => (
                <div key={i.l} className="rounded-lg bg-white/10 p-3 ring-1 ring-white/15">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-white/70">
                    {i.alert ? <AlertTriangle className="size-3 text-amber-200" /> : <Trophy className="size-3 text-amber-200" />}
                    {i.l}
                  </div>
                  <div className="mt-1 text-sm font-semibold">{i.v}</div>
                  <div className="mt-0.5 text-xs text-white/75">{i.d}</div>
                </div>
              ))}
            </div>
          </Card>
        </section>

        <footer className="pt-4 text-center text-xs text-muted-foreground">
          CareCloud Reports Center · Generated for {state} · {new Date().toLocaleString("en-IN")}
        </footer>
      </div>
    </div>
  );
}
