import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ReportShell, SummaryCard, DataTable, StatusBadge, Card, CardHeader } from "@/components/dashboard/ReportLayout";
import { getManagers, unslugify } from "@/components/dashboard/reportData";

export const Route = createFileRoute("/state/$state/managers")({
  component: ManagersReport,
  head: () => ({ meta: [{ title: "Managers Report" }] }),
});

function ManagersReport() {
  const { state } = Route.useParams();
  const name = unslugify(state);
  const all = useMemo(() => getManagers(name), [name]);
  const [q, setQ] = useState("");
  const rows = all.filter((m) => m.name.toLowerCase().includes(q.toLowerCase()) || m.region.toLowerCase().includes(q.toLowerCase()));
  const active = all.filter((m) => m.status === "Active").length;
  const team = all.reduce((s, m) => s + m.nurses, 0);
  const avgConv = (all.reduce((s, m) => s + m.conversion, 0) / all.length).toFixed(1);
  const topRanked = [...all].sort((a, b) => b.conversion - a.conversion).slice(0, 10);
  const byPatients = [...all].sort((a, b) => b.patients - a.patients).slice(0, 10);

  return (
    <ReportShell
      state={name}
      title={`${name} Managers Report`}
      breadcrumbLeaf="Managers"
      rows={all as unknown as Record<string, unknown>[]}
      filename={`${state}-managers.csv`}
      search={q}
      onSearch={setQ}
    >
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <SummaryCard label="Total Managers" value={all.length} />
        <SummaryCard label="Active Managers" value={active} />
        <SummaryCard label="Team Size (Nurses)" value={team} />
        <SummaryCard label="Avg Conversion" value={`${avgConv}%`} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Manager Performance Ranking" subtitle="Top 10 by conversion rate" />
          <div className="h-[280px] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topRanked} layout="vertical" margin={{ left: 60 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={110} />
                <Tooltip />
                <Bar dataKey="conversion" fill="#1e6ad6" radius={[0,2,2,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title="Patients Managed by Manager" />
          <div className="h-[280px] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byPatients}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 9 }} angle={-25} textAnchor="end" height={60} interval={0} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="patients" fill="#5cb1ff" radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-4">
        <DataTable
          rows={rows}
          columns={[
            { key: "name", label: "Manager" },
            { key: "region", label: "Region" },
            { key: "nurses", label: "Nurses", align: "right" },
            { key: "patients", label: "Patients", align: "right", render: (r) => r.patients.toLocaleString() },
            { key: "conversion", label: "Conv. %", align: "right", render: (r) => `${r.conversion}%` },
            { key: "campaigns", label: "Campaigns", align: "right" },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      </div>
    </ReportShell>
  );
}