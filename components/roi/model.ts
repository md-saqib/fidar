export type Mode = "below" | "min" | "avg" | "max";
export type CatKey = "fraud" | "ops" | "friction" | "card" | "other";
export type DataMode = "benchmark" | "company";

export type Item = { id: string; name: string; desc: string; min: number; max: number; source: string };
export type Category = { name: string; color: string; items: Item[] };

export const REGIONS = [
  {
    group: "Americas",
    options: [
      { value: "north_america", label: "North America" },
      { value: "latam", label: "Mexico & Central America" },
      { value: "south_america", label: "South America" },
    ],
  },
  {
    group: "Europe & CIS",
    options: [
      { value: "eu_uk", label: "EU / UK" },
      { value: "eastern_europe", label: "Eastern Europe" },
      { value: "cis", label: "CIS countries" },
    ],
  },
  {
    group: "Asia-Pacific",
    options: [
      { value: "india", label: "Indian subcontinent" },
      { value: "asia", label: "Asia (excl. Indian subcontinent & South Asia)" },
      { value: "south_asia", label: "South Asia" },
      { value: "anz", label: "Australia & New Zealand" },
    ],
  },
  {
    group: "Africa & Middle East",
    options: [
      { value: "gcc", label: "GCC" },
      { value: "north_africa", label: "North Africa" },
      { value: "rest_africa", label: "Rest of Africa" },
    ],
  },
] as const;

export const regionMultipliers: Record<string, number> = {
  north_america: 1.2,
  latam: 1.0,
  south_america: 0.9,
  eu_uk: 1.1,
  eastern_europe: 0.95,
  cis: 0.85,
  india: 0.8,
  asia: 0.9,
  south_asia: 0.75,
  anz: 1.0,
  gcc: 1.05,
  north_africa: 0.7,
  rest_africa: 0.65,
};

export const costItems: Record<CatKey, Category> = {
  fraud: {
    name: "Fraud losses",
    color: "var(--brand-5)",
    items: [
      { id: "fraud1", name: "Account takeover and phishing", desc: "Takeover via credential theft, phishing and social engineering", min: 15.0, max: 51.0, source: "Javelin Strategy 2025, FBI IC3 2024" },
      { id: "fraud2", name: "ATM card skimming", desc: "Card-present fraud from skimming devices and PIN capture", min: 3.75, max: 10.0, source: "Pindrop 2024, Sift Fraud Index" },
      { id: "fraud3", name: "Investigation and remediation", desc: "$150–$400 per case, roughly 2% of customers file a claim each year", min: 3.0, max: 8.0, source: "Forrester 2024, Javelin Strategy" },
      { id: "fraud4", name: "Takeover chargebacks", desc: "Takeover chargebacks average $876 against $271 for standard disputes", min: 0.55, max: 1.15, source: "Sift Q3 2024, Jumio Fraud Report" },
      { id: "fraud5", name: "Fake outbound sales calls", desc: "Customer disputes and reputational cost from impersonated agents", min: 0.5, max: 2.0, source: "Pindrop 2024, FBI IC3 call centre data" },
    ],
  },
  ops: {
    name: "Operations",
    color: "var(--brand-3)",
    items: [
      { id: "ops1", name: "Platform consolidation, six to one", desc: "Replacing six separate authentication contracts with one platform", min: 0.9, max: 2.5, source: "Gartner Authentication Market Analysis 2024" },
      { id: "ops2", name: "Password resets and helpdesk", desc: "$70–$87 per reset, and 20–30% of users reset at least once a year", min: 14.0, max: 27.0, source: "Forrester Customer Experience Survey 2024" },
      { id: "ops3", name: "OTP and PIN support calls", desc: "Around $115 per call, at 1–3 authentication calls per customer", min: 0.5, max: 2.0, source: "COPC Center Operations Benchmarking 2024" },
      { id: "ops4", name: "Compliance and audit scope", desc: "Six audit surfaces reduced to a single compliance scope", min: 0.4, max: 1.0, source: "Gartner Identity and Access Management research" },
    ],
  },
  friction: {
    name: "Friction and lost revenue",
    color: "var(--brand-2)",
    items: [
      { id: "friction1", name: "3DS checkout abandonment", desc: "2–3% conversion loss from OTP redirects at checkout", min: 0.68, max: 2.25, source: "PPRO Group, Germain UX 2025" },
      { id: "friction2", name: "Authentication handle time", desc: "20–70 seconds per call spent verifying PINs and security questions", min: 0.5, max: 2.0, source: "COPC Contact Center Analytics 2024" },
      { id: "friction3", name: "OTP message costs", desc: "$0.01–$0.05 per SMS, at 10–20 OTPs per customer per year", min: 0.1, max: 0.5, source: "Global telecom pricing benchmarks 2024" },
      { id: "friction4", name: "Churn after a fraud event", desc: "25–30% of takeover victims leave, at $200–$800 lifetime value", min: 0.24, max: 0.8, source: "Javelin Strategy 2025, banking research" },
    ],
  },
  card: {
    name: "Card lifecycle",
    color: "var(--brand-1)",
    items: [
      { id: "card1", name: "Production, fulfilment and replacement", desc: "EMV and NFC production, personalisation, delivery and reissue", min: 2.27, max: 3.65, source: "PCI-DSS certified personalisation bureaux 2024" },
    ],
  },
  other: {
    name: "Your own line items",
    color: "var(--faint)",
    items: [
      { id: "other1", name: "Line item one", desc: "Add any cost this model does not already capture", min: 0, max: 100, source: "Your institution" },
      { id: "other2", name: "Line item two", desc: "Add any cost this model does not already capture", min: 0, max: 100, source: "Your institution" },
      { id: "other3", name: "Line item three", desc: "Add any cost this model does not already capture", min: 0, max: 100, source: "Your institution" },
    ],
  },
};

export const CAT_KEYS = Object.keys(costItems) as CatKey[];
export const MODES: Mode[] = ["below", "min", "avg", "max"];
export const MODE_LABEL: Record<Mode, string> = { below: "Half min", min: "Min", avg: "Avg", max: "Max" };

export const FRAUD_REDUCTION = 1.0;
export const BELOW_FACTOR = 0.5;

export const DEFAULTS = { region: "north_america", customers: "3000000", enrollment: 80, fee: "1.00" };
export const ENROL_MIN = 10;
export const ENROL_MAX = 100;

export type ModelState = {
  region: string;
  dataMode: DataMode;
  customers: string;
  enrollment: number;
  fee: string;
  allMode: Mode | null;
  categoryMode: Partial<Record<CatKey, Mode | null>>;
  itemMode: Record<string, Mode>;
  belowValues: Record<string, number>;
  customValues: Record<string, number>;
};

export const initialModel = (): ModelState => ({
  region: DEFAULTS.region,
  dataMode: "benchmark",
  customers: DEFAULTS.customers,
  enrollment: DEFAULTS.enrollment,
  fee: DEFAULTS.fee,
  allMode: "avg",
  categoryMode: { fraud: "avg", ops: "avg", friction: "avg", card: "avg" },
  itemMode: {},
  belowValues: {},
  customValues: {},
});

export const seedFor = (item: Item, mode: Mode, region: string) => {
  const m = regionMultipliers[region];
  const lo = item.min * m;
  const hi = item.max * m;
  return mode === "min" ? lo : mode === "max" ? hi : mode === "below" ? lo * BELOW_FACTOR : (lo + hi) / 2;
};

export function rateFor(s: ModelState, key: CatKey, item: Item) {
  if (key === "other") return s.customValues[item.id] || 0;
  if (s.belowValues[item.id] !== undefined) return s.belowValues[item.id];
  return seedFor(item, s.itemMode[item.id] || "avg", s.region);
}

export function compute(s: ModelState) {
  const customers = Math.max(0, parseFloat(s.customers) || 0);
  const enrolment = s.enrollment / 100;
  const fee = Math.max(0, parseFloat(s.fee) || 0);

  let perCustomer = 0;
  let total = 0;
  const lines: Record<string, number> = {};
  const catTotals = {} as Record<CatKey, number>;

  for (const key of CAT_KEYS) {
    let catTotal = 0;
    for (const item of costItems[key].items) {
      const r = rateFor(s, key, item);
      perCustomer += r;
      const line = customers * r;
      lines[item.id] = line;
      catTotal += line;
    }
    catTotals[key] = catTotal;
    total += catTotal;
  }

  const enrolled = customers * enrolment;
  const licence = enrolled * fee;
  const exposure = total;
  const effPerCustomer = customers > 0 ? exposure / customers : 0;
  const recovered = enrolled * effPerCustomer * FRAUD_REDUCTION;
  const net = recovered - licence;
  const roi = licence > 0 ? (net / licence) * 100 : 0;

  return { customers, fee, enrolled, licence, exposure, effPerCustomer, perCustomer, total, net, roi, lines, catTotals, multiplier: regionMultipliers[s.region] };
}

export type Result = ReturnType<typeof compute>;

export function sourceNote(s: ModelState) {
  if (s.dataMode === "benchmark") {
    return "Pick MIN / AVG / MAX per driver from the published range. Switch to “Your company” to type your own exact figures.";
  }
  switch (s.allMode) {
    case "below":
      return "Every driver sits at half the low end of its published range.";
    case "min":
      return "Every driver sits at the low end of its published range.";
    case "avg":
      return "Every driver sits at the midpoint of its published range.";
    case "max":
      return "Every driver sits at the high end of its published range.";
    default:
      return "Rates set driver by driver. Use these to reset them all at once.";
  }
}

export function money(n: number) {
  const sign = n < 0 ? "−" : "";
  const a = Math.abs(n);
  if (a >= 1e9) return sign + "$" + (a / 1e9).toFixed(2) + "B";
  if (a >= 1e6) return sign + "$" + (a / 1e6).toFixed(1) + "M";
  if (a >= 1e3) return sign + "$" + Math.round(a / 1e3).toLocaleString("en-US") + "K";
  return sign + "$" + Math.round(a).toLocaleString("en-US");
}

export const rate = (n: number) => "$" + n.toFixed(2);
export const pct = (n: number) => Math.round(n).toLocaleString("en-US") + "%";
export const moneyExact = (n: number) => "$" + Math.floor(Math.max(0, n)).toLocaleString("en-US");

export const SECONDS_PER_YEAR = 31557600;
