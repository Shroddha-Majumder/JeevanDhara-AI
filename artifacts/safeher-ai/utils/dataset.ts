export interface Incident {
  id: string;
  latitude: number;
  longitude: number;
  risk_level: "high" | "medium" | "low";
  risk_score: number;
  crime_type: "harassment" | "unsafe_area" | "violence" | "suspicious" | "other";
  timestamp: string;
  description?: string;
}

export interface Hospital {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  phone: string;
  address: string;
}

export interface PoliceStation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  phone: string;
  address: string;
}

export const HOSPITALS: Hospital[] = [
  {
    id: "h1",
    name: "Howrah District Hospital",
    latitude: 22.5890,
    longitude: 88.3285,
    phone: "03326384700",
    address: "Howrah, West Bengal 711101",
  },
  {
    id: "h2",
    name: "SSKM Hospital",
    latitude: 22.5373,
    longitude: 88.3422,
    phone: "03322041942",
    address: "244, AJC Bose Rd, Bhowanipore, Kolkata",
  },
  {
    id: "h3",
    name: "Shyamdaspur Primary Health Centre",
    latitude: 22.5650,
    longitude: 88.3100,
    phone: "03326311200",
    address: "Howrah, West Bengal",
  },
];

export const POLICE_STATIONS: PoliceStation[] = [
  {
    id: "p1",
    name: "Howrah Police Station",
    latitude: 22.5870,
    longitude: 88.3290,
    phone: "03326312550",
    address: "Howrah, West Bengal 711101",
  },
  {
    id: "p2",
    name: "Shibpur Police Station",
    latitude: 22.5600,
    longitude: 88.3420,
    phone: "03326552040",
    address: "Shibpur, Howrah",
  },
  {
    id: "p3",
    name: "Maidan Police Outpost",
    latitude: 22.5740,
    longitude: 88.3410,
    phone: "03326311100",
    address: "Howrah Maidan, Howrah",
  },
];

const BASE_LAT = 22.5726;
const BASE_LNG = 88.3399;

export const SEED_INCIDENTS: Incident[] = [
  { id: "1", latitude: 22.5726, longitude: 88.3639, risk_level: "high", risk_score: 0.92, crime_type: "harassment", timestamp: "2026-05-22T10:00:00Z", description: "Reported harassment near railway station" },
  { id: "2", latitude: 22.5750, longitude: 88.3610, risk_level: "medium", risk_score: 0.61, crime_type: "unsafe_area", timestamp: "2026-05-22T12:00:00Z", description: "Unsafe area near underpass" },
  { id: "3", latitude: 22.5700, longitude: 88.3580, risk_level: "high", risk_score: 0.88, crime_type: "violence", timestamp: "2026-05-21T22:00:00Z", description: "Violent altercation reported" },
  { id: "4", latitude: 22.5780, longitude: 88.3500, risk_level: "low", risk_score: 0.22, crime_type: "suspicious", timestamp: "2026-05-22T08:00:00Z", description: "Suspicious activity near market" },
  { id: "5", latitude: 22.5810, longitude: 88.3470, risk_level: "medium", risk_score: 0.55, crime_type: "harassment", timestamp: "2026-05-22T14:00:00Z", description: "Verbal harassment reported" },
  { id: "6", latitude: 22.5660, longitude: 88.3620, risk_level: "high", risk_score: 0.95, crime_type: "violence", timestamp: "2026-05-20T23:00:00Z", description: "Night-time assault reported" },
  { id: "7", latitude: 22.5730, longitude: 88.3460, risk_level: "low", risk_score: 0.18, crime_type: "unsafe_area", timestamp: "2026-05-22T09:00:00Z", description: "Poor lighting near lane" },
  { id: "8", latitude: 22.5770, longitude: 88.3550, risk_level: "medium", risk_score: 0.63, crime_type: "harassment", timestamp: "2026-05-21T18:00:00Z", description: "Harassment near bus stop" },
  { id: "9", latitude: 22.5690, longitude: 88.3490, risk_level: "high", risk_score: 0.85, crime_type: "suspicious", timestamp: "2026-05-21T21:00:00Z", description: "Gang activity spotted" },
  { id: "10", latitude: 22.5840, longitude: 88.3420, risk_level: "low", risk_score: 0.25, crime_type: "unsafe_area", timestamp: "2026-05-22T11:00:00Z", description: "Construction zone blockage" },
  { id: "11", latitude: 22.5715, longitude: 88.3600, risk_level: "high", risk_score: 0.90, crime_type: "harassment", timestamp: "2026-05-22T20:00:00Z", description: "Repeated harassment on main road" },
  { id: "12", latitude: 22.5760, longitude: 88.3400, risk_level: "medium", risk_score: 0.58, crime_type: "violence", timestamp: "2026-05-21T16:00:00Z", description: "Brawl near junction" },
  { id: "13", latitude: 22.5680, longitude: 88.3560, risk_level: "low", risk_score: 0.30, crime_type: "suspicious", timestamp: "2026-05-22T07:00:00Z", description: "Unknown person following pedestrians" },
  { id: "14", latitude: 22.5820, longitude: 88.3600, risk_level: "high", risk_score: 0.87, crime_type: "violence", timestamp: "2026-05-20T22:30:00Z", description: "Chain snatching incident" },
  { id: "15", latitude: 22.5745, longitude: 88.3350, risk_level: "medium", risk_score: 0.67, crime_type: "unsafe_area", timestamp: "2026-05-22T15:00:00Z", description: "No CCTV, poorly lit area" },
  { id: "16", latitude: 22.5670, longitude: 88.3300, risk_level: "low", risk_score: 0.15, crime_type: "other", timestamp: "2026-05-22T10:30:00Z", description: "General safety concern" },
  { id: "17", latitude: 22.5795, longitude: 88.3480, risk_level: "high", risk_score: 0.93, crime_type: "harassment", timestamp: "2026-05-21T19:00:00Z", description: "Severe harassment reported" },
  { id: "18", latitude: 22.5720, longitude: 88.3420, risk_level: "medium", risk_score: 0.50, crime_type: "suspicious", timestamp: "2026-05-22T13:00:00Z", description: "Suspicious vehicle parked" },
  { id: "19", latitude: 22.5855, longitude: 88.3380, risk_level: "low", risk_score: 0.20, crime_type: "unsafe_area", timestamp: "2026-05-22T06:00:00Z", description: "Slippery road at night" },
  { id: "20", latitude: 22.5640, longitude: 88.3450, risk_level: "high", risk_score: 0.82, crime_type: "violence", timestamp: "2026-05-21T23:30:00Z", description: "Robbery attempt reported" },
  { id: "21", latitude: 22.5710, longitude: 88.3520, risk_level: "medium", risk_score: 0.60, crime_type: "harassment", timestamp: "2026-05-22T16:00:00Z", description: "Catcalling near school" },
  { id: "22", latitude: 22.5780, longitude: 88.3650, risk_level: "high", risk_score: 0.91, crime_type: "violence", timestamp: "2026-05-20T21:00:00Z", description: "Knife attack reported" },
  { id: "23", latitude: 22.5755, longitude: 88.3320, risk_level: "low", risk_score: 0.28, crime_type: "suspicious", timestamp: "2026-05-22T08:30:00Z", description: "Men loitering near park" },
  { id: "24", latitude: 22.5690, longitude: 88.3700, risk_level: "high", risk_score: 0.86, crime_type: "harassment", timestamp: "2026-05-21T20:00:00Z", description: "Stalking incident reported" },
  { id: "25", latitude: 22.5830, longitude: 88.3550, risk_level: "medium", risk_score: 0.53, crime_type: "unsafe_area", timestamp: "2026-05-22T17:00:00Z", description: "Overcrowded area, easy pickpocketing" },
  { id: "26", latitude: 22.5740, longitude: 88.3580, risk_level: "low", risk_score: 0.23, crime_type: "other", timestamp: "2026-05-22T11:30:00Z", description: "Minor dispute" },
  { id: "27", latitude: 22.5660, longitude: 88.3380, risk_level: "high", risk_score: 0.89, crime_type: "violence", timestamp: "2026-05-21T22:30:00Z", description: "Physical assault reported" },
  { id: "28", latitude: 22.5715, longitude: 88.3440, risk_level: "medium", risk_score: 0.56, crime_type: "harassment", timestamp: "2026-05-22T15:30:00Z", description: "Obscene gestures reported" },
  { id: "29", latitude: 22.5800, longitude: 88.3620, risk_level: "low", risk_score: 0.32, crime_type: "suspicious", timestamp: "2026-05-22T09:30:00Z", description: "Unmarked car following person" },
  { id: "30", latitude: 22.5870, longitude: 88.3460, risk_level: "high", risk_score: 0.94, crime_type: "harassment", timestamp: "2026-05-20T20:00:00Z", description: "Severe verbal abuse at station" },
  { id: "31", latitude: 22.5680, longitude: 88.3520, risk_level: "medium", risk_score: 0.65, crime_type: "unsafe_area", timestamp: "2026-05-22T14:30:00Z", description: "Broken street lights reported" },
  { id: "32", latitude: 22.5725, longitude: 88.3360, risk_level: "low", risk_score: 0.17, crime_type: "other", timestamp: "2026-05-22T12:30:00Z", description: "General concern filed" },
  { id: "33", latitude: 22.5760, longitude: 88.3700, risk_level: "high", risk_score: 0.96, crime_type: "violence", timestamp: "2026-05-19T21:00:00Z", description: "Mugging reported at night" },
  { id: "34", latitude: 22.5810, longitude: 88.3380, risk_level: "medium", risk_score: 0.59, crime_type: "suspicious", timestamp: "2026-05-22T13:30:00Z", description: "Suspicious gathering reported" },
  { id: "35", latitude: 22.5700, longitude: 88.3450, risk_level: "low", risk_score: 0.26, crime_type: "unsafe_area", timestamp: "2026-05-22T10:00:00Z", description: "Unsafe alley entrance" },
  { id: "36", latitude: 22.5650, longitude: 88.3680, risk_level: "high", risk_score: 0.84, crime_type: "harassment", timestamp: "2026-05-21T19:30:00Z", description: "Eve-teasing incident" },
  { id: "37", latitude: 22.5785, longitude: 88.3510, risk_level: "medium", risk_score: 0.62, crime_type: "violence", timestamp: "2026-05-21T17:00:00Z", description: "Escalated argument reported" },
  { id: "38", latitude: 22.5730, longitude: 88.3660, risk_level: "low", risk_score: 0.21, crime_type: "suspicious", timestamp: "2026-05-22T07:30:00Z", description: "Odd behaviour near temple" },
  { id: "39", latitude: 22.5840, longitude: 88.3490, risk_level: "high", risk_score: 0.88, crime_type: "violence", timestamp: "2026-05-20T23:00:00Z", description: "Violent robbery reported" },
  { id: "40", latitude: 22.5695, longitude: 88.3560, risk_level: "medium", risk_score: 0.51, crime_type: "harassment", timestamp: "2026-05-22T16:30:00Z", description: "Harassment near school gates" },
  { id: "41", latitude: 22.5750, longitude: 88.3290, risk_level: "low", risk_score: 0.29, crime_type: "unsafe_area", timestamp: "2026-05-22T08:00:00Z", description: "No footpath, risk area" },
  { id: "42", latitude: 22.5670, longitude: 88.3600, risk_level: "high", risk_score: 0.91, crime_type: "suspicious", timestamp: "2026-05-21T20:30:00Z", description: "Dangerous men spotted" },
  { id: "43", latitude: 22.5815, longitude: 88.3430, risk_level: "medium", risk_score: 0.64, crime_type: "harassment", timestamp: "2026-05-22T15:00:00Z", description: "Unwanted touching reported" },
  { id: "44", latitude: 22.5720, longitude: 88.3490, risk_level: "low", risk_score: 0.19, crime_type: "other", timestamp: "2026-05-22T11:00:00Z", description: "Minor safety issue" },
  { id: "45", latitude: 22.5660, longitude: 88.3460, risk_level: "high", risk_score: 0.93, crime_type: "violence", timestamp: "2026-05-20T22:00:00Z", description: "Stab wound victim found" },
  { id: "46", latitude: 22.5800, longitude: 88.3580, risk_level: "medium", risk_score: 0.57, crime_type: "unsafe_area", timestamp: "2026-05-22T14:00:00Z", description: "Waterlogged dangerous road" },
  { id: "47", latitude: 22.5735, longitude: 88.3330, risk_level: "low", risk_score: 0.24, crime_type: "suspicious", timestamp: "2026-05-22T09:00:00Z", description: "Unexplained gathering" },
  { id: "48", latitude: 22.5690, longitude: 88.3630, risk_level: "high", risk_score: 0.87, crime_type: "harassment", timestamp: "2026-05-21T21:30:00Z", description: "Severe harassment reported at night" },
  { id: "49", latitude: 22.5855, longitude: 88.3560, risk_level: "medium", risk_score: 0.68, crime_type: "violence", timestamp: "2026-05-21T18:30:00Z", description: "Drunken brawl reported" },
  { id: "50", latitude: 22.5710, longitude: 88.3410, risk_level: "low", risk_score: 0.16, crime_type: "other", timestamp: "2026-05-22T12:00:00Z", description: "General safety concern near market" },
];

const CRIME_TYPES: Incident["crime_type"][] = ["harassment", "unsafe_area", "violence", "suspicious", "other"];
const RISK_LEVELS: Incident["risk_level"][] = ["high", "medium", "low"];

export function generateDataset(count: number): Incident[] {
  const incidents: Incident[] = [...SEED_INCIDENTS];
  const spread = 0.05;

  for (let i = SEED_INCIDENTS.length; i < count; i++) {
    const riskLevel = RISK_LEVELS[Math.floor(Math.random() * 3)];
    const riskScore =
      riskLevel === "high"
        ? 0.7 + Math.random() * 0.3
        : riskLevel === "medium"
        ? 0.4 + Math.random() * 0.3
        : Math.random() * 0.35;

    incidents.push({
      id: (i + 1).toString(),
      latitude: BASE_LAT + (Math.random() - 0.5) * spread * 2,
      longitude: BASE_LNG + (Math.random() - 0.5) * spread * 2,
      risk_level: riskLevel,
      risk_score: parseFloat(riskScore.toFixed(2)),
      crime_type: CRIME_TYPES[Math.floor(Math.random() * CRIME_TYPES.length)],
      timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 3600 * 1000).toISOString(),
    });
  }

  return incidents;
}

export function getDataset(): Incident[] {
  return SEED_INCIDENTS;
}

export function getAreaSafetyScore(incidents: Incident[]): number {
  if (incidents.length === 0) return 85;
  const avgRisk = incidents.reduce((s, i) => s + i.risk_score, 0) / incidents.length;
  return Math.max(0, Math.min(100, Math.round((1 - avgRisk) * 100)));
}
