import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ReportShell, SummaryCard, DataTable, Card, CardHeader } from "@/components/dashboard/ReportLayout";
import { getCampaigns, unslugify } from "@/components/dashboard/reportData";
import { diseases, kpiByState } from "@/components/dashboard/mockData";

export const Route = createFileRoute("/state/$state/conversion")({
  component: ConversionReport,
  head: () => ({ meta: [{ title: "Conversion Analytics" }] }),
});

function ConversionReport() {
  const { state } = Route.useParams();
  const name = unslugify(state);
  const k = kpiByState[name];
  const campaigns = useMemo(() => getCampaigns(name), [name]);
  const months = Array.from({ length: 12 }, (_, i) => ({
    month: new Date(2025, i, 1).toLocaleString("default", { month: "short" }),
    conversion: +(5 + Math.sin(i / 2) * 1.5 + i * 0.15).toFixed(2),
  }));
  const byDisease = diseases.map((d) => ({ disease: d.disease.split(" ")[0], conversion: parseFloat(d.conversion) }));
  const byCampaign = campaigns.map((c) => ({ name: c.name.split(" ")[0], conversion: c.conversion }));
  const best = [...campaigns].sort((a, b) => b.conversion - a.conversion)[0];

  const tableRows = campaigns.map((c) => ({
    name: c.name,
    leads: c.leads,
    qualified: Math.round(c.leads * 0.45),
    enrolled: Math.round(c.leads * (c.conversion / 100)),
    conversion: `${c.conversion}%`,
  }));

  return (
    <ReportShell state={name} title={`${name} Conversion Analytics`} breadcrumbLeaf="Conversion"
      rows={tableRows as unknown as Record<string, unknown>[]} filename={`${state}-conversion.csv`}>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <SummaryCard label="Overall Conversion" value={k.conversion} />
        <SummaryCard label="Best Campaign" value={best.name} />
        <SummaryCard label="Best Nurse" value="Priya Patel" hint="10.2%" />
        <SummaryCard label="Best Region" value="San Diego" />
      </div>

      <Card className="mt-4">
        <CardHeader title="Conversion Trend — Last 12 Months" />
        <div className="h-[280px] p-3">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={months}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} unit="%" />
              <Tooltip />
              <Line type="monotone" dataKey="conversion" stroke="#1e6ad6" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Conversion by Disease" />
          <div className="h-[280px] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byDisease}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="disease" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} unit="%" />
                <Tooltip />
                <Bar dataKey="conversion" fill="#1e6ad6" radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title="Conversion by Campaign" />
          <div className="h-[280px] p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCampaign}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} unit="%" />
                <Tooltip />
                <Bar dataKey="conversion" fill="#5cb1ff" radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-4">
        <DataTable rows={tableRows} columns={[
          { key: "name", label: "Campaign" },
          { key: "leads", label: "Leads", align: "right", render: (r) => r.leads.toLocaleString() },
          { key: "qualified", label: "Qualified", align: "right", render: (r) => r.qualified.toLocaleString() },
          { key: "enrolled", label: "Enrolled", align: "right", render: (r) => r.enrolled.toLocaleString() },
          { key: "conversion", label: "Conv. %", align: "right" },
        ]} />
      </div>
    </ReportShell>
  );
}