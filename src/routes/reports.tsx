import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Cloud, Download } from "lucide-react";
import {
  STATES, kpiByState, campaigns, leadSources, funnel,
  diseases, nurses, topCities, onTreatment,
} from "@/components/dashboard/mockData";

export const Route = createFileRoute("/reports")({
  component: ReportsPage,
  head: () => ({
    meta: [
      { title: "Reports — State Manager Dashboard" },
      { name: "description", content: "Consolidated reports for campaigns, nurses, diseases, and patient pipeline across all states." },
    ],
  }),
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-border bg-card shadow-sm">
      <div className="border-b border-border px-5 py-3">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      </div>
      <div className="overflow-x-auto">{children}</div>
    </section>
  );
}

function Th({ children, right }: { children: React.ReactNode; right?: boolean }) {
  return (
    <th className={`px-4 py-2 font-medium ${right ? "text-right" : "text-left"}`}>{children}</th>
  );
}

function ReportsPage() {
  const fmt = (n: number) => n.toLocaleString("en-IN");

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
              Consolidated Reports <span className="text-muted-foreground font-normal">— All Indian States</span>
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

        <div className="grid grid-cols-1 gap-4">
          <Section title="State-wise KPI Summary">
            <table className="w-full text-sm">
              <thead className="bg-secondary/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <Th>State</Th>
                  <Th right>Managers</Th>
                  <Th right>Nurses</Th>
                  <Th right>Pipeline</Th>
                  <Th right>Contacted Today</Th>
                  <Th right>Conversion</Th>
                  <Th right>Campaigns</Th>
                  <Th right>On Treatment</Th>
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
          </Section>

          <Section title="Campaign Performance Report">
            <table className="w-full text-sm">
              <thead className="bg-secondary/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <Th>Campaign</Th><Th>Platform</Th><Th right>Reach</Th><Th right>Leads</Th>
                  <Th right>Cost</Th><Th right>CPL</Th><Th right>Conv.</Th><Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((c) => (
                  <tr key={c.name} className="border-t border-border hover:bg-secondary/40">
                    <td className="px-4 py-2.5 font-medium">{c.name}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{c.platform}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{fmt(c.reach)}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{fmt(c.leads)}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">₹{fmt(c.cost)}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">₹{c.cpl.toFixed(2)}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{c.conv}</td>
                    <td className="px-4 py-2.5">{c.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <Section title="Lead Source Breakdown">
              <table className="w-full text-sm">
                <thead className="bg-secondary/60 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr><Th>Source</Th><Th right>Share</Th></tr>
                </thead>
                <tbody>
                  {leadSources.map((l) => (
                    <tr key={l.name} className="border-t border-border">
                      <td className="px-4 py-2.5 font-medium">{l.name}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{l.value}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Section>

            <Section title="Patient Conversion Funnel">
              <table className="w-full text-sm">
                <thead className="bg-secondary/60 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr><Th>Stage</Th><Th right>Patients</Th><Th right>Drop-off</Th></tr>
                </thead>
                <tbody>
                  {funnel.map((s, i) => {
                    const prev = i === 0 ? null : funnel[i - 1].value;
                    const drop = prev ? (((prev - s.value) / prev) * 100).toFixed(1) + "%" : "—";
                    return (
                      <tr key={s.stage} className="border-t border-border">
                        <td className="px-4 py-2.5 font-medium">{s.stage}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums">{fmt(s.value)}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-rose-600">{drop}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Section>
          </div>

          <Section title="Therapeutic Area Breakdown">
            <table className="w-full text-sm">
              <thead className="bg-secondary/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <Th>Disease</Th><Th right>Patients</Th><Th>Severity</Th><Th right>Conv.</Th><Th right>Sites</Th>
                </tr>
              </thead>
              <tbody>
                {diseases.map((d) => (
                  <tr key={d.disease} className="border-t border-border">
                    <td className="px-4 py-2.5 font-medium">{d.disease}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{fmt(d.patients)}</td>
                    <td className="px-4 py-2.5">{d.severity}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{d.conversion}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{d.sites}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>

          <Section title="Nurse Performance Report">
            <table className="w-full text-sm">
              <thead className="bg-secondary/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <Th>Nurse</Th><Th right>Assigned</Th><Th right>Contacted Today</Th><Th right>Conv.</Th><Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {nurses.map((n) => (
                  <tr key={n.name} className="border-t border-border">
                    <td className="px-4 py-2.5 font-medium">{n.name}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{n.assigned}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{n.today}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{n.conv}</td>
                    <td className="px-4 py-2.5">{n.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <Section title="Top Cities by Patient Volume">
              <table className="w-full text-sm">
                <thead className="bg-secondary/60 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr><Th>City</Th><Th right>Patients</Th></tr>
                </thead>
                <tbody>
                  {topCities.map((c) => (
                    <tr key={c.city} className="border-t border-border">
                      <td className="px-4 py-2.5 font-medium">{c.city}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{fmt(c.patients)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Section>

            <Section title="Currently on Treatment">
              <table className="w-full text-sm">
                <thead className="bg-secondary/60 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr><Th>Disease</Th><Th right>Patients</Th><Th right>30-day Trend</Th></tr>
                </thead>
                <tbody>
                  {onTreatment.map((t) => (
                    <tr key={t.disease} className="border-t border-border">
                      <td className="px-4 py-2.5 font-medium">{t.disease}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{t.patients}</td>
                      <td className={`px-4 py-2.5 text-right tabular-nums ${t.trend === "up" ? "text-emerald-600" : "text-rose-600"}`}>
                        {t.change}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Section>
          </div>
        </div>
      </div>
    </div>
  );
}