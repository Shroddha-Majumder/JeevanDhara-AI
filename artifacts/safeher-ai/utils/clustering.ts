import { Incident } from "./dataset";

export interface Cluster {
  id: string;
  latitude: number;
  longitude: number;
  radius: number;
  incidents: Incident[];
  risk_level: "high" | "medium" | "low";
  avg_risk_score: number;
  count: number;
}

const GRID_CELL_SIZE = 0.003;

export function clusterIncidents(incidents: Incident[]): Cluster[] {
  const grid = new Map<string, Incident[]>();

  for (const incident of incidents) {
    const cellLat = Math.floor(incident.latitude / GRID_CELL_SIZE) * GRID_CELL_SIZE;
    const cellLng = Math.floor(incident.longitude / GRID_CELL_SIZE) * GRID_CELL_SIZE;
    const key = `${cellLat.toFixed(6)},${cellLng.toFixed(6)}`;
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key)!.push(incident);
  }

  const clusters: Cluster[] = [];
  let idx = 0;

  for (const [key, clusterIncidents] of grid.entries()) {
    const [lat, lng] = key.split(",").map(Number);
    const avgScore =
      clusterIncidents.reduce((s, i) => s + i.risk_score, 0) / clusterIncidents.length;

    const hasHigh = clusterIncidents.some((i) => i.risk_level === "high");
    const hasMedium = clusterIncidents.some((i) => i.risk_level === "medium");
    const riskLevel: "high" | "medium" | "low" = hasHigh
      ? "high"
      : hasMedium
      ? "medium"
      : "low";

    clusters.push({
      id: idx.toString(),
      latitude: lat + GRID_CELL_SIZE / 2,
      longitude: lng + GRID_CELL_SIZE / 2,
      radius: Math.max(120, Math.min(600, clusterIncidents.length * 40)),
      incidents: clusterIncidents,
      risk_level: riskLevel,
      avg_risk_score: parseFloat(avgScore.toFixed(2)),
      count: clusterIncidents.length,
    });
    idx++;
  }

  return clusters;
}

export function getClusterColor(riskLevel: "high" | "medium" | "low"): string {
  switch (riskLevel) {
    case "high":
      return "#FF3B5C";
    case "medium":
      return "#FFB800";
    case "low":
      return "#00E676";
  }
}

export function getDangerZones(clusters: Cluster[]): Cluster[] {
  return clusters.filter((c) => c.avg_risk_score > 0.6).sort((a, b) => b.avg_risk_score - a.avg_risk_score);
}

export function getSafeZones(clusters: Cluster[]): Cluster[] {
  return clusters.filter((c) => c.avg_risk_score <= 0.3);
}
