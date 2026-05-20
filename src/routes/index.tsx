import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/dashboard/Dashboard";

export const Route = createFileRoute("/")({
  component: Dashboard,
  head: () => ({
    meta: [
      { title: "State Manager Dashboard" },
      { name: "description", content: "Salesforce-style state manager dashboard for patient pipeline, campaigns, and nurse performance." },
    ],
  }),
});
