import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { ReportShell, SummaryCard, DataTable, StatusBadge, Card, CardHeader } from "@/components/dashboard/ReportLayout";
import { getNurses, unslugify } from "@/components/dashboard/reportData";

export const Route = createFileRoute("/state/$state/nurses")({
  component: NursesReport,
  head: () => ({ meta: [{ title: "Nurses Report" }] }),
});

function NursesReport() {
  const { state } = Route.useParams();
  const name = unslugify(state);
  const all = useMemo(() => getNurses(name), [name]);
  const [q, setQ] = useState("");
  const rows = all.filter((n) => n.name.toLowerCase().includes(q.toLowerCase()));
  const active = all.filter((n) => n.status === "Active").length;
  const assigned = all.reduce((s, n) => s + n.assigned, 0);
  const contacted = all.reduce((s, n) => s + n.contacted, 0);
  const rate = ((contacted / assigned) * 100).toFixed(1);
  const top = [...all].sort((a, b) => b.conversion - a.conversion).slice(0, 10);
  const cvc = [...all].slice(0, 10).map((n) => ({ name: n.name.split(" ")[0], contacted: n.contacted, converted: Math.round(n.contacted * n.conversion / 100) }));

  return (
    <ReportShell state={name} title={`${name} Nurses Report`} breadcrumbLeaf="Nurses"
      rows={all as unknown as Record<string, unknown>[]} filename={`${state}-nurses.csv`}
      search={q} onSearch={setQ}>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <SummaryCard label="Total Nurses" value={all.length} />
        <SummaryCard label="Active Nurses" value={active} />
        <SummaryCard label="Patients Assigned" value={assigned.toLocaleString()} />
        <SummaryCard label="Contact Rate" value={`${rate}%`} />
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Top Performing Nurses" />
          <div className="h-[280px] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={top} layout="vertical" margin={{ left: 60 }}>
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
          <CardHeader title="Contacted vs Converted" />
          <div className="h-[280px] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cvc}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip /><Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="contacted" fill="#1e6ad6" radius={[2,2,0,0]} />
                <Bar dataKey="converted" fill="#5cb1ff" radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
      <div className="mt-4">
        <DataTable rows={rows} columns={[
          { key: "name", label: "Nurse" },
          { key: "manager", label: "Manager" },
          { key: "assigned", label: "Assigned", align: "right" },
          { key: "contacted", label: "Contacted Today", align: "right" },
          { key: "conversion", label: "Conv. %", align: "right", render: (r) => `${r.conversion}%` },
          { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
        ]} />
      </div>
    </ReportShell>
  );
}