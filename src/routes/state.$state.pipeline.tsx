import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ReportShell, SummaryCard, DataTable, StatusBadge, Card, CardHeader } from "@/components/dashboard/ReportLayout";
import { getPipeline, unslugify } from "@/components/dashboard/reportData";
import { funnel } from "@/components/dashboard/mockData";

export const Route = createFileRoute("/state/$state/pipeline")({
  component: PipelineReport,
  head: () => ({ meta: [{ title: "Pipeline Report" }] }),
});

function PipelineReport() {
  const { state } = Route.useParams();
  const name = unslugify(state);
  const all = useMemo(() => getPipeline(name), [name]);
  const [q, setQ] = useState("");
  const rows = all.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()) || p.id.toLowerCase().includes(q.toLowerCase()));

  const stages = funnel.map((s) => ({ stage: s.stage, value: s.value }));
  const maxF = funnel[0].value;
  const monthly = Array.from({ length: 12 }, (_, i) => ({
    month: new Date(2025, i, 1).toLocaleString("default", { month: "short" }),
    leads: 1200 + Math.round(Math.sin(i / 2) * 400 + i * 80),
  }));

  return (
    <ReportShell state={name} title="Patient Pipeline Report" breadcrumbLeaf="Pipeline"
      rows={all as unknown as Record<string, unknown>[]} filename={`${state}-pipeline.csv`}
      search={q} onSearch={setQ}>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <SummaryCard label="Total Patients" value={all.length * 178} />
        <SummaryCard label="New Leads" value={(all.length * 42).toLocaleString()} />
        <SummaryCard label="Qualified Leads" value={(all.length * 18).toLocaleString()} />
        <SummaryCard label="Enrollment Rate" value="2.1%" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-1">
          <CardHeader title="Funnel" />
          <div className="space-y-2 p-4">
            {funnel.map((s) => (
              <div key={s.stage}>
                <div className="mb-1 flex justify-between text-xs"><span className="font-medium">{s.stage}</span><span className="tabular-nums text-muted-foreground">{s.value.toLocaleString()}</span></div>
                <div className="h-2 rounded-full bg-secondary">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#1e6ad6] to-[#5cb1ff]" style={{ width: `${(s.value / maxF) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader title="Pipeline Stage Distribution" />
          <div className="h-[300px] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stages}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="stage" tick={{ fontSize: 9 }} angle={-25} textAnchor="end" height={70} interval={0} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#1e6ad6" radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title="Monthly Lead Growth" />
          <div className="h-[300px] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line type="monotone" dataKey="leads" stroke="#1e6ad6" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-4">
        <DataTable rows={rows} columns={[
          { key: "id", label: "Patient ID" },
          { key: "name", label: "Name" },
          { key: "disease", label: "Disease" },
          { key: "source", label: "Source" },
          { key: "stage", label: "Stage" },
          { key: "nurse", label: "Assigned Nurse" },
          { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
        ]} />
      </div>
    </ReportShell>
  );
}