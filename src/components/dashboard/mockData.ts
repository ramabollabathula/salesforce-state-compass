export const STATES = [
  "Maharashtra", "Karnataka", "Tamil Nadu", "Delhi", "Gujarat", "West Bengal", "Uttar Pradesh", "Telangana",
] as const;
export type StateName = (typeof STATES)[number];

export const kpiByState: Record<string, {
  managers: number; nurses: number; pipeline: number; contactedToday: number;
  conversion: string; campaigns: number; onTreatment: number;
}> = {
  Maharashtra:      { managers: 12, nurses: 84, pipeline: 14230, contactedToday: 412, conversion: "8.2%", campaigns: 18, onTreatment: 642 },
  Karnataka:        { managers: 10, nurses: 71, pipeline: 11890, contactedToday: 365, conversion: "7.6%", campaigns: 15, onTreatment: 514 },
  "Tamil Nadu":     { managers: 9,  nurses: 63, pipeline: 9870,  contactedToday: 298, conversion: "9.1%", campaigns: 14, onTreatment: 488 },
  Delhi:            { managers: 8,  nurses: 55, pipeline: 8210,  contactedToday: 256, conversion: "6.9%", campaigns: 12, onTreatment: 401 },
  Gujarat:          { managers: 6,  nurses: 41, pipeline: 5320,  contactedToday: 174, conversion: "7.2%", campaigns: 9,  onTreatment: 287 },
  "West Bengal":    { managers: 7,  nurses: 48, pipeline: 6110,  contactedToday: 188, conversion: "7.8%", campaigns: 10, onTreatment: 312 },
  "Uttar Pradesh":  { managers: 5,  nurses: 36, pipeline: 4480,  contactedToday: 142, conversion: "6.5%", campaigns: 8,  onTreatment: 231 },
  Telangana:        { managers: 6,  nurses: 39, pipeline: 4920,  contactedToday: 158, conversion: "7.0%", campaigns: 9,  onTreatment: 254 },
};

export const campaigns = [
  { name: "Diabetes Awareness Q2", platform: "Meta",     reach: 245000, leads: 1820, cost: 18400, cpl: 10.11, conv: "6.4%", status: "Active" },
  { name: "Cardio Screening Push", platform: "Google",   reach: 188000, leads: 1410, cost: 22100, cpl: 15.67, conv: "5.8%", status: "Active" },
  { name: "Oncology Trial Recruit", platform: "Email",   reach: 92000,  leads: 740,  cost: 4200,  cpl: 5.68,  conv: "8.9%", status: "Active" },
  { name: "Pediatric Referral Net", platform: "Referral", reach: 41000, leads: 612,  cost: 1800,  cpl: 2.94,  conv: "12.1%", status: "Active" },
  { name: "Mental Health Awareness", platform: "Meta",   reach: 156000, leads: 980,  cost: 11200, cpl: 11.43, conv: "4.2%", status: "Paused" },
  { name: "Rare Disease Outreach",  platform: "Google",  reach: 67000,  leads: 410,  cost: 8900,  cpl: 21.71, conv: "9.6%", status: "Active" },
  { name: "Senior Wellness Drive",  platform: "Email",   reach: 78000,  leads: 520,  cost: 3100,  cpl: 5.96,  conv: "6.1%", status: "Ended" },
];

export const leadSources = [
  { name: "Meta",     value: 38 },
  { name: "Google",   value: 27 },
  { name: "Email",    value: 18 },
  { name: "Referral", value: 12 },
  { name: "Organic",  value: 5 },
];

export const funnel = [
  { stage: "Reached",          value: 100000 },
  { stage: "Website Visitors", value: 30000 },
  { stage: "Screener Cleared", value: 10000 },
  { stage: "Nurse Contacted",  value: 2000 },
  { stage: "Medical Records",  value: 200 },
  { stage: "Site Visit",       value: 100 },
  { stage: "Enrolled",         value: 40 },
];

export const dailyContact = Array.from({ length: 30 }, (_, i) => {
  const contacted = 280 + Math.round(Math.sin(i / 3) * 60 + Math.random() * 80);
  const responded = Math.round(contacted * (0.32 + Math.random() * 0.18));
  const d = new Date();
  d.setDate(d.getDate() - (29 - i));
  return { day: `${d.getMonth() + 1}/${d.getDate()}`, contacted, responded };
});

export const diseases = [
  { disease: "Type 2 Diabetes",        patients: 3420, severity: "Moderate", conversion: "7.8%", sites: 14 },
  { disease: "Hypertension",           patients: 2890, severity: "Mild",     conversion: "9.2%", sites: 18 },
  { disease: "Breast Cancer",          patients: 1240, severity: "Severe",   conversion: "11.4%", sites: 9 },
  { disease: "Rheumatoid Arthritis",   patients: 980,  severity: "Moderate", conversion: "6.5%", sites: 7 },
  { disease: "Major Depression",       patients: 1670, severity: "Moderate", conversion: "5.1%", sites: 11 },
  { disease: "COPD",                   patients: 720,  severity: "Severe",   conversion: "8.7%", sites: 6 },
];

export const nurses = [
  { name: "Sarah Chen",      assigned: 142, today: 28, conv: "9.4%", status: "Online" },
  { name: "Marcus Johnson",  assigned: 128, today: 22, conv: "8.1%", status: "Online" },
  { name: "Priya Patel",     assigned: 156, today: 31, conv: "10.2%", status: "Online" },
  { name: "David Kim",       assigned: 118, today: 15, conv: "6.8%", status: "Away" },
  { name: "Lisa Rodriguez",  assigned: 134, today: 26, conv: "8.9%", status: "Online" },
  { name: "James Williams",  assigned: 102, today: 12, conv: "5.4%", status: "Offline" },
  { name: "Anna Schmidt",    assigned: 147, today: 29, conv: "9.7%", status: "Online" },
];

export const topCities = [
  { city: "Mumbai",     patients: 2840 },
  { city: "Pune",       patients: 1920 },
  { city: "Nagpur",     patients: 1680 },
  { city: "Nashik",     patients: 1240 },
  { city: "Thane",      patients: 980 },
  { city: "Aurangabad", patients: 870 },
  { city: "Solapur",    patients: 720 },
];

export const onTreatment = [
  { disease: "Type 2 Diabetes",     patients: 184, trend: "up"   as const, change: "+12%" },
  { disease: "Hypertension",        patients: 142, trend: "up"   as const, change: "+8%" },
  { disease: "Breast Cancer",       patients: 78,  trend: "down" as const, change: "-3%" },
  { disease: "Rheumatoid Arthritis", patients: 64, trend: "up"   as const, change: "+5%" },
  { disease: "Major Depression",    patients: 96,  trend: "up"   as const, change: "+14%" },
  { disease: "COPD",                patients: 48,  trend: "down" as const, change: "-2%" },
];