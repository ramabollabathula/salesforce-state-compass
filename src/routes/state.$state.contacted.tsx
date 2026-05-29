import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { ReportShell, SummaryCard, DataTable, StatusBadge, Card, CardHeader } from "@/components/dashboard/ReportLayout";
import { getContacted, unslugify } from "@/components/dashboard/reportData";

const COLORS = ["#1e6ad6","#5cb1ff","#f59e0b","#ef4444","#10b981"];

export const Route = createFileRoute("/state/$state/contacted")({
  component: ContactedReport,
  head: () => ({ meta: [{ title: "Contacted Today Report" }] }),
});

function ContactedReport() {
  const { state } = Route.useParams();
  const name = unslugify(state);
  const all = useMemo(() => getContacted(name), [name]);
  const [q, setQ] = useState("");
  const rows = all.filter((r) => r.patient.toLowerCase().includes(q.toLowerCase()));
  const responded = all.filter((r) => r.response === "Responded").length;
  const none = all.filter((r) => r.response === "No Response").length;
  const follow = all.filter((r) => r.response === "Follow-up").length;

  const hourly = Array.from({ length: 11 }, (_, i) => {
    const h = 8 + i;
    return { hour: `${h}:00`, contacts: all.filter((r) => parseInt(r.time) === h).length };
  });
  const breakdown = ["Responded","No Response","Follow-up","Voicemail"].map((k) => ({
    name: k, value: all.filter((r) => r.response === k).length,
  }));

  return (
    <ReportShell state={name} title="Patients Contacted Today" breadcrumbLeaf="Contacted Today"
      rows={all as unknown as Record<string, unknown>[]} filename={`${state}-contacted.csv`}
      search={q} onSearch={setQ}>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <SummaryCard label="Total Contacted" value={all.length} />
        <SummaryCard label="Responded" value={responded} />
        <SummaryCard label="No Response" value={none} />
        <SummaryCard label="Follow-up Required" value={follow} />
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Hourly Contact Activity" />
          <div className="h-[280px] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourly}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="contacts" fill="#1e6ad6" radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title="Response Breakdown" />
          <div className="h-[280px] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={breakdown} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
                  {breakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip /><Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
      <div className="mt-4">
        <DataTable rows={rows} columns={[
          { key: "id", label: "Patient ID" },
          { key: "patient", label: "Patient" },
          { key: "nurse", label: "Nurse" },
          { key: "time", label: "Contact Time" },
          { key: "response", label: "Response", render: (r) => <StatusBadge status={r.response} /> },
          { key: "nextAction", label: "Next Action" },
        ]} />
      </div>
    </ReportShell>
  );
}