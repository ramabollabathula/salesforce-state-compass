import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ReportShell, SummaryCard, DataTable, Card, CardHeader } from "@/components/dashboard/ReportLayout";
import { getTreatment, unslugify } from "@/components/dashboard/reportData";

export const Route = createFileRoute("/state/$state/treatment")({
  component: TreatmentReport,
  head: () => ({ meta: [{ title: "Treatment Report" }] }),
});

function TreatmentReport() {
  const { state } = Route.useParams();
  const name = unslugify(state);
  const all = useMemo(() => getTreatment(name), [name]);
  const active = all.reduce((s, r) => s + r.active, 0);
  const news = all.reduce((s, r) => s + r.new, 0);
  const completed = all.reduce((s, r) => s + r.completed, 0);
  const retention = Math.round(all.reduce((s, r) => s + r.retention, 0) / all.length);

  const trend = Array.from({ length: 12 }, (_, i) => ({
    month: new Date(2025, i, 1).toLocaleString("default", { month: "short" }),
    patients: 800 + Math.round(i * 35 + Math.sin(i) * 50),
  }));

  return (
    <ReportShell state={name} title="Patients Currently on Treatment" breadcrumbLeaf="Treatment"
      rows={all as unknown as Record<string, unknown>[]} filename={`${state}-treatment.csv`}>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <SummaryCard label="Active Patients" value={active.toLocaleString()} />
        <SummaryCard label="New Enrollments" value={news} />
        <SummaryCard label="Completed" value={completed} />
        <SummaryCard label="Retention Rate" value={`${retention}%`} />
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Patients by Disease" />
          <div className="h-[300px] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={all}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="disease" tick={{ fontSize: 9 }} angle={-25} textAnchor="end" height={70} interval={0} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="active" fill="#1e6ad6" radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title="Treatment Growth Trend" />
          <div className="h-[300px] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line type="monotone" dataKey="patients" stroke="#1e6ad6" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
      <div className="mt-4">
        <DataTable rows={all} columns={[
          { key: "disease", label: "Disease" },
          { key: "active", label: "Active", align: "right" },
          { key: "new", label: "New This Month", align: "right" },
          { key: "completed", label: "Completed", align: "right" },
          { key: "retention", label: "Retention %", align: "right", render: (r) => `${r.retention}%` },
          { key: "trend", label: "Trend", render: (r) => (
            <span className={`inline-flex items-center gap-1 text-sm font-semibold ${r.trend === "up" ? "text-emerald-600" : "text-rose-600"}`}>
              {r.trend === "up" ? <ArrowUpRight className="size-4" /> : <ArrowDownRight className="size-4" />}
              {r.trend === "up" ? "Up" : "Down"}
            </span>
          )},
        ]} />
      </div>
    </ReportShell>
  );
}