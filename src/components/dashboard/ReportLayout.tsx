import { Link } from "@tanstack/react-router";
import { Cloud, ChevronRight, Download, FileSpreadsheet, FileText, Printer, Search, Filter } from "lucide-react";
import { ReactNode } from "react";
import { STATES } from "./mockData";

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Active:  "bg-emerald-100 text-emerald-700 ring-emerald-200",
    Running: "bg-emerald-100 text-emerald-700 ring-emerald-200",
    Online:  "bg-emerald-100 text-emerald-700 ring-emerald-200",
    Responded: "bg-emerald-100 text-emerald-700 ring-emerald-200",
    Paused:  "bg-amber-100 text-amber-700 ring-amber-200",
    Away:    "bg-amber-100 text-amber-700 ring-amber-200",
    "Follow-up": "bg-amber-100 text-amber-700 ring-amber-200",
    Voicemail: "bg-sky-100 text-sky-700 ring-sky-200",
    Inactive: "bg-muted text-muted-foreground ring-border",
    Offline:  "bg-muted text-muted-foreground ring-border",
    Ended:    "bg-muted text-muted-foreground ring-border",
    "No Response": "bg-rose-100 text-rose-700 ring-rose-200",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${map[status] ?? "bg-muted text-muted-foreground ring-border"}`}>
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-lg border border-border bg-card shadow-sm ${className}`}>{children}</div>;
}

export function CardHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between border-b border-border px-5 py-3">
      <div>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function SummaryCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <Card className="p-4">
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-2 text-2xl font-semibold tabular-nums text-foreground">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </Card>
  );
}

function exportCSV(rows: Record<string, unknown>[], filename: string) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? "")).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function FilterBar({
  state, rows, filename, search, onSearch,
}: {
  state: string;
  rows?: Record<string, unknown>[];
  filename?: string;
  search?: string;
  onSearch?: (v: string) => void;
}) {
  return (
    <Card className="p-3 mt-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 text-xs font-medium text-muted-foreground mr-2">
          <Filter className="size-3.5" /> Filters
        </div>
        <select className="rounded-md border border-input bg-card px-2 py-1.5 text-xs" defaultValue={state}>
          {STATES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="rounded-md border border-input bg-card px-2 py-1.5 text-xs"><option>All Regions</option></select>
        <select className="rounded-md border border-input bg-card px-2 py-1.5 text-xs"><option>All Managers</option></select>
        <select className="rounded-md border border-input bg-card px-2 py-1.5 text-xs"><option>All Diseases</option></select>
        <select className="rounded-md border border-input bg-card px-2 py-1.5 text-xs"><option>Last 30 days</option><option>Last 90 days</option><option>YTD</option></select>
        {onSearch && (
          <div className="relative ml-auto">
            <Search className="absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search ?? ""}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search…"
              className="rounded-md border border-input bg-card pl-7 pr-2 py-1.5 text-xs w-44 focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        )}
        <div className={`flex items-center gap-1 ${onSearch ? "" : "ml-auto"}`}>
          <button onClick={() => rows && filename && exportCSV(rows, filename)} className="inline-flex items-center gap-1 rounded-md border border-input bg-card px-2 py-1.5 text-xs font-medium hover:bg-accent">
            <Download className="size-3.5" /> CSV
          </button>
          <button onClick={() => rows && filename && exportCSV(rows, filename.replace(".csv", ".xls"))} className="inline-flex items-center gap-1 rounded-md border border-input bg-card px-2 py-1.5 text-xs font-medium hover:bg-accent">
            <FileSpreadsheet className="size-3.5" /> Excel
          </button>
          <button onClick={() => window.print()} className="inline-flex items-center gap-1 rounded-md border border-input bg-card px-2 py-1.5 text-xs font-medium hover:bg-accent">
            <FileText className="size-3.5" /> PDF
          </button>
          <button onClick={() => window.print()} className="inline-flex items-center gap-1 rounded-md border border-input bg-card px-2 py-1.5 text-xs font-medium hover:bg-accent">
            <Printer className="size-3.5" /> Print
          </button>
        </div>
      </div>
    </Card>
  );
}

export function Breadcrumb({ state, leaf }: { state: string; leaf: string }) {
  return (
    <nav className="flex items-center gap-1 text-xs text-muted-foreground">
      <Link to="/" className="hover:text-foreground">Dashboard</Link>
      <ChevronRight className="size-3" />
      <span>{state}</span>
      <ChevronRight className="size-3" />
      <span className="text-foreground font-medium">{leaf}</span>
    </nav>
  );
}

export function ReportShell({
  state, title, breadcrumbLeaf, children, rows, filename, search, onSearch,
}: {
  state: string;
  title: string;
  breadcrumbLeaf: string;
  children: ReactNode;
  rows?: Record<string, unknown>[];
  filename?: string;
  search?: string;
  onSearch?: (v: string) => void;
}) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-[#0b5cab]">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-2.5">
          <Link to="/" className="flex items-center gap-2 text-white">
            <Cloud className="size-5" />
            <span className="text-sm font-semibold tracking-tight">CareCloud</span>
            <span className="ml-3 text-xs text-white/70">Clinical Outreach</span>
          </Link>
          <div className="flex items-center gap-3 text-xs text-white/80">
            <span>State Manager</span>
            <div className="size-7 rounded-full bg-white/20 ring-1 ring-white/30" />
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[1600px] px-6 py-6">
        <Breadcrumb state={state} leaf={breadcrumbLeaf} />
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
        <FilterBar state={state} rows={rows} filename={filename} search={search} onSearch={onSearch} />
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

export function DataTable<T extends Record<string, unknown>>({
  columns, rows, pageSize = 15,
}: {
  columns: { key: keyof T; label: string; align?: "left" | "right"; render?: (row: T) => ReactNode }[];
  rows: T[];
  pageSize?: number;
}) {
  // simple paginated table
  return <PaginatedTable columns={columns} rows={rows} pageSize={pageSize} />;
}

import { useState } from "react";
function PaginatedTable<T extends Record<string, unknown>>({
  columns, rows, pageSize,
}: {
  columns: { key: keyof T; label: string; align?: "left" | "right"; render?: (row: T) => ReactNode }[];
  rows: T[];
  pageSize: number;
}) {
  const [page, setPage] = useState(0);
  const total = Math.max(1, Math.ceil(rows.length / pageSize));
  const slice = rows.slice(page * pageSize, page * pageSize + pageSize);
  return (
    <Card>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-secondary/60 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              {columns.map((c) => (
                <th key={String(c.key)} className={`px-4 py-2 font-medium ${c.align === "right" ? "text-right" : "text-left"}`}>{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slice.map((row, i) => (
              <tr key={i} className="border-t border-border hover:bg-secondary/40">
                {columns.map((c) => (
                  <td key={String(c.key)} className={`px-4 py-2.5 ${c.align === "right" ? "text-right tabular-nums" : ""}`}>
                    {c.render ? c.render(row) : String(row[c.key] ?? "")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-border px-4 py-2 text-xs text-muted-foreground">
        <div>Showing {slice.length} of {rows.length}</div>
        <div className="flex items-center gap-2">
          <button disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))} className="rounded border border-input px-2 py-1 disabled:opacity-50">Prev</button>
          <span>Page {page + 1} / {total}</span>
          <button disabled={page >= total - 1} onClick={() => setPage((p) => Math.min(total - 1, p + 1))} className="rounded border border-input px-2 py-1 disabled:opacity-50">Next</button>
        </div>
      </div>
    </Card>
  );
}