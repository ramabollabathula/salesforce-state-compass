import { STATES } from "./mockData";

export const slugify = (s: string) => s.toLowerCase().replace(/\s+/g, "-");
export const unslugify = (slug: string) =>
  STATES.find((s) => slugify(s) === slug) ?? "California";

const FIRST = ["John","Sarah","Emma","Olivia","Marcus","Priya","David","Lisa","James","Anna","Michael","Jessica","Robert","Linda","William","Patricia","Daniel","Barbara","Matthew","Susan","Joseph","Karen","Christopher","Nancy","Andrew","Betty","Ryan","Helen","Brandon","Sandra","Kevin","Donna","Brian","Carol","Jason","Ruth","Justin","Sharon","Eric","Michelle","Scott","Laura","Stephen","Sarah","Frank","Kimberly","Gregory","Deborah","Raymond","Amy"];
const LAST = ["Smith","Wilson","Davis","Brown","Johnson","Patel","Kim","Rodriguez","Williams","Schmidt","Garcia","Miller","Martinez","Anderson","Taylor","Thomas","Hernandez","Moore","Martin","Jackson","Thompson","White","Lopez","Lee","Gonzalez","Harris","Clark","Lewis","Robinson","Walker","Perez","Hall","Young","Allen","Sanchez","Wright","King","Scott","Green","Baker","Adams","Nelson","Hill","Ramirez","Campbell","Mitchell","Roberts","Carter","Phillips","Evans"];

function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const REGIONS = ["Los Angeles","San Diego","San Francisco","Sacramento","Fresno","San Jose","Oakland","Long Beach"];
const DISEASES = ["Type 2 Diabetes","Hypertension","Breast Cancer","Rheumatoid Arthritis","Major Depression","COPD","Asthma","Migraine"];
const SOURCES = ["Meta","Google","Email","Referral","Organic"];
const STAGES = ["Reached","Website Visitors","Screener Cleared","Nurse Contacted","Medical Records","Site Visit","Enrolled"];
const STATUSES_AC = ["Active","Active","Active","Inactive"];
const RESPONSES = ["Responded","No Response","Follow-up","Responded","Voicemail"];

function pick<T>(arr: T[], r: () => number) { return arr[Math.floor(r() * arr.length)]; }

export type Manager = {
  id: string; name: string; region: string; nurses: number;
  patients: number; conversion: number; campaigns: number; status: string;
};

export function getManagers(state: string): Manager[] {
  const r = rand(state.length * 17 + 3);
  return Array.from({ length: 24 }, (_, i) => ({
    id: `MGR-${1000 + i}`,
    name: `${pick(FIRST, r)} ${pick(LAST, r)}`,
    region: pick(REGIONS, r),
    nurses: 4 + Math.floor(r() * 14),
    patients: 800 + Math.floor(r() * 2400),
    conversion: +(5 + r() * 8).toFixed(1),
    campaigns: 1 + Math.floor(r() * 7),
    status: r() > 0.15 ? "Active" : "Inactive",
  }));
}

export type NurseRow = {
  id: string; name: string; manager: string; assigned: number;
  contacted: number; conversion: number; status: string;
};

export function getNurses(state: string): NurseRow[] {
  const r = rand(state.length * 23 + 7);
  const managers = getManagers(state).map((m) => m.name);
  return Array.from({ length: 60 }, (_, i) => ({
    id: `NUR-${2000 + i}`,
    name: `${pick(FIRST, r)} ${pick(LAST, r)}`,
    manager: pick(managers, r),
    assigned: 60 + Math.floor(r() * 120),
    contacted: 5 + Math.floor(r() * 28),
    conversion: +(4 + r() * 10).toFixed(1),
    status: r() > 0.85 ? "Offline" : r() > 0.7 ? "Away" : "Active",
  }));
}

export type PipelinePatient = {
  id: string; name: string; disease: string; source: string;
  stage: string; nurse: string; status: string;
};

export function getPipeline(state: string): PipelinePatient[] {
  const r = rand(state.length * 31 + 11);
  const nurses = getNurses(state).map((n) => n.name);
  return Array.from({ length: 80 }, (_, i) => ({
    id: `PT-${10000 + i}`,
    name: `${pick(FIRST, r)} ${pick(LAST, r)}`,
    disease: pick(DISEASES, r),
    source: pick(SOURCES, r),
    stage: pick(STAGES, r),
    nurse: pick(nurses, r),
    status: r() > 0.2 ? "Active" : "Inactive",
  }));
}

export type ContactRow = {
  id: string; patient: string; nurse: string; time: string;
  response: string; nextAction: string;
};

export function getContacted(state: string): ContactRow[] {
  const r = rand(state.length * 41 + 13);
  const nurses = getNurses(state).map((n) => n.name);
  return Array.from({ length: 70 }, (_, i) => {
    const h = Math.floor(r() * 10) + 8;
    const m = Math.floor(r() * 60);
    return {
      id: `PT-${20000 + i}`,
      patient: `${pick(FIRST, r)} ${pick(LAST, r)}`,
      nurse: pick(nurses, r),
      time: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`,
      response: pick(RESPONSES, r),
      nextAction: pick(["Schedule callback","Send info","No action","Book site visit","Review records"], r),
    };
  });
}

export type CampaignRow = {
  name: string; platform: string; budget: number; spend: number;
  reach: number; leads: number; cpl: number; conversion: number; status: string;
};

export function getCampaigns(state: string): CampaignRow[] {
  const r = rand(state.length * 43 + 17);
  const names = ["Diabetes Awareness","Cancer Screening","Cardio Push","Mental Health","Pediatric Net","Rare Disease","Senior Wellness","Asthma Outreach","Migraine Trial","COPD Awareness","Hypertension Drive","Arthritis Recruit"];
  const platforms = ["Meta","Google","Email","Referral","TikTok"];
  return names.map((n) => {
    const budget = 10000 + Math.floor(r() * 30000);
    const spend = Math.floor(budget * (0.4 + r() * 0.55));
    const leads = 300 + Math.floor(r() * 2200);
    return {
      name: n,
      platform: pick(platforms, r),
      budget, spend,
      reach: 30000 + Math.floor(r() * 200000),
      leads,
      cpl: +(spend / leads).toFixed(2),
      conversion: +(4 + r() * 9).toFixed(1),
      status: r() > 0.2 ? "Running" : r() > 0.5 ? "Paused" : "Ended",
    };
  });
}

export type TreatmentRow = {
  disease: string; active: number; new: number; completed: number;
  retention: number; trend: "up" | "down";
};

export function getTreatment(state: string): TreatmentRow[] {
  const r = rand(state.length * 47 + 19);
  return DISEASES.map((d) => ({
    disease: d,
    active: 60 + Math.floor(r() * 240),
    new: 5 + Math.floor(r() * 40),
    completed: Math.floor(r() * 20),
    retention: 78 + Math.floor(r() * 18),
    trend: r() > 0.35 ? "up" : "down",
  }));
}

export const KPI_ROUTES = {
  managers: "managers",
  nurses: "nurses",
  pipeline: "pipeline",
  contacted: "contacted",
  conversion: "conversion",
  campaigns: "campaigns",
  treatment: "treatment",
} as const;