import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { ReportShell, SummaryCard, DataTable, StatusBadge, Card, CardHeader } from "@/components/dashboard/ReportLayout";
import { getCampaigns, unslugify } from "@/components/dashboard/reportData";

const COLORS = ["#1e6ad6","#5cb1ff","#9bd0ff","#f59e0b","#10b981"];

export const Route = createFileRoute("/state/$state/campaigns")({
  component: CampaignsReport,
  head: () => ({ meta: [{ title: "Active Campaigns" }] }),
});

function CampaignsReport() {
  const { state } = Route.useParams();
  const name = unslugify(state);
  const all = useMemo(() => getCampaigns(name), [name]);
  const [q, setQ] = useState("");
  const rows = all.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));
  const spend = all.reduce((s, c) => s + c.spend, 0);
  const leads = all.reduce((s, c) => s + c.leads, 0);
  const avgCpl = (spend / leads).toFixed(2);

  const byPlatform = Object.entries(
    all.reduce<Record<string, number>>((acc, c) => { acc[c.platform] = (acc[c.platform] ?? 0) + c.leads; return acc; }, {})
  ).map(([name, value]) => ({ name, value }));

  return (
    <ReportShell state={name} title="Active Campaigns Dashboard" breadcrumbLeaf="Campaigns"
      rows={all as unknown as Record<string, unknown>[]} filename={`${state}-campaigns.csv`}
      search={q} onSearch={setQ}>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <SummaryCard label="Total Campaigns" value={all.length} />
        <SummaryCard label="Total Spend" value={`$${spend.toLocaleString()}`} />
        <SummaryCard label="Total Leads" value={leads.toLocaleString()} />
        <SummaryCard label="Average CPL" value={`$${avgCpl}`} />
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Campaign Spend vs Leads" />
          <div className="h-[300px] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={all}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 9 }} angle={-25} textAnchor="end" height={60} interval={0} />
                <YAxis yAxisId="l" tick={{ fontSize: 10 }} />
                <YAxis yAxisId="r" orientation="right" tick={{ fontSize: 10 }} />
                <Tooltip /><Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar yAxisId="l" dataKey="spend" fill="#1e6ad6" name="Spend ($)" />
                <Bar yAxisId="r" dataKey="leads" fill="#5cb1ff" name="Leads" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title="Platform Performance" />
          <div className="h-[300px] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byPlatform} dataKey="value" nameKey="name" innerRadius={55} outerRadius={100}>
                  {byPlatform.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip /><Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
      <div className="mt-4">
        <DataTable rows={rows} columns={[
          { key: "name", label: "Campaign" },
          { key: "platform", label: "Platform" },
          { key: "budget", label: "Budget", align: "right", render: (r) => `$${r.budget.toLocaleString()}` },
          { key: "spend", label: "Spend", align: "right", render: (r) => `$${r.spend.toLocaleString()}` },
          { key: "reach", label: "Reach", align: "right", render: (r) => r.reach.toLocaleString() },
          { key: "leads", label: "Leads", align: "right", render: (r) => r.leads.toLocaleString() },
          { key: "cpl", label: "CPL", align: "right", render: (r) => `$${r.cpl}` },
          { key: "conversion", label: "Conv. %", align: "right", render: (r) => `${r.conversion}%` },
          { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
        ]} />
      </div>
    </ReportShell>
  );
}