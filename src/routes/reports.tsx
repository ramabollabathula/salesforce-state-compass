import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft, Cloud, Download,
  UserCog, Stethoscope, Users, PhoneCall, TrendingUp, Megaphone, Activity,
} from "lucide-react";
import { STATES, kpiByState } from "@/components/dashboard/mockData";

export const Route = createFileRoute("/reports")({
  component: ReportsPage,
  head: () => ({
    meta: [
      { title: "Reports — State Manager Dashboard" },
      { name: "description", content: "KPI reports for managers, nurses, pipeline, outreach, conversion, campaigns, and treatment across all Indian states." },
    ],
  }),
});

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-card shadow-sm p-5">
      {children}
    </div>
  );
}

function Kpi({ icon: Icon, label, value, accent }: { icon: React.ElementType; label: string; value: string | number; accent?: string }) {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wide text-muted-foreground">{label}</span>
        <span className={`flex size-8 items-center justify-center rounded-md ${accent ?? "bg-primary/10 text-primary"}`}>
          <Icon className="size-4" />
        </span>
      </div>
      <div className="mt-3 text-2xl font-semibold text-foreground tabular-nums">{value}</div>
    </Card>
  );
}

function ReportsPage() {
  const fmt = (n: number) => n.toLocaleString("en-IN");

  const totals = STATES.reduce(
    (acc, s) => {
      const k = kpiByState[s];
      acc.managers += k.managers;
      acc.nurses += k.nurses;
      acc.pipeline += k.pipeline;
      acc.contactedToday += k.contactedToday;
      acc.campaigns += k.campaigns;
      acc.onTreatment += k.onTreatment;
      return acc;
    },
    { managers: 0, nurses: 0, pipeline: 0, contactedToday: 0, campaigns: 0, onTreatment: 0 }
  );

  const avgConversion = (
    STATES.reduce((sum, s) => sum + parseFloat(kpiByState[s].conversion), 0) / STATES.length
  ).toFixed(1) + "%";

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-[#0b5cab]">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-2.5">
          <div className="flex items-center gap-2 text-white">
            <Cloud className="size-5" />
            <span className="text-sm font-semibold tracking-tight">CareCloud</span>
            <span className="ml-3 text-xs text-white/70">Reports</span>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-md bg-white/15 px-3 py-1.5 text-xs font-medium text-white ring-1 ring-white/25 hover:bg-white/25"
          >
            <ArrowLeft className="size-3.5" />
            Back to Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] px-6 py-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Reports</div>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
              KPI Summary Report <span className="text-muted-foreground font-normal">— All Indian States</span>
            </h1>
          </div>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-md border border-input bg-card px-3 py-2 text-xs font-medium text-foreground shadow-sm hover:bg-secondary"
          >
            <Download className="size-3.5" />
            Export / Print
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
          <Kpi icon={UserCog}   label="Managers"        value={totals.managers} />
          <Kpi icon={Stethoscope} label="Nurses"        value={totals.nurses} />
          <Kpi icon={Users}     label="Pipeline"        value={fmt(totals.pipeline)} />
          <Kpi icon={PhoneCall} label="Contacted Today" value={totals.contactedToday} />
          <Kpi icon={TrendingUp} label="Conversion"     value={avgConversion} accent="bg-emerald-100 text-emerald-700" />
          <Kpi icon={Megaphone} label="Active Campaigns" value={totals.campaigns} />
          <Kpi icon={Activity}  label="On Treatment"    value={totals.onTreatment} accent="bg-sky-100 text-sky-700" />
        </div>

        <div className="mt-6 rounded-lg border border-border bg-card shadow-sm">
          <div className="border-b border-border px-5 py-3">
            <h2 className="text-sm font-semibold text-foreground">State-wise KPI Breakdown</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-2 text-left font-medium">State</th>
                  <th className="px-4 py-2 text-right font-medium">Managers</th>
                  <th className="px-4 py-2 text-right font-medium">Nurses</th>
                  <th className="px-4 py-2 text-right font-medium">Pipeline</th>
                  <th className="px-4 py-2 text-right font-medium">Contacted Today</th>
                  <th className="px-4 py-2 text-right font-medium">Conversion</th>
                  <th className="px-4 py-2 text-right font-medium">Campaigns</th>
                  <th className="px-4 py-2 text-right font-medium">On Treatment</th>
                </tr>
              </thead>
              <tbody>
                {STATES.map((s) => {
                  const k = kpiByState[s];
                  return (
                    <tr key={s} className="border-t border-border hover:bg-secondary/40">
                      <td className="px-4 py-2.5 font-medium">{s}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{k.managers}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{k.nurses}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{fmt(k.pipeline)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{k.contactedToday}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{k.conversion}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{k.campaigns}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{k.onTreatment}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
