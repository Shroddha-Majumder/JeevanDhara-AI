import { Incident } from "./dataset";

export function getRiskColor(riskLevel: "high" | "medium" | "low"): string {
  switch (riskLevel) {
    case "high":
      return "#FF3B5C";
    case "medium":
      return "#FFB800";
    case "low":
      return "#00E676";
  }
}

export function getRiskLabel(riskLevel: "high" | "medium" | "low"): string {
  switch (riskLevel) {
    case "high":
      return "HIGH RISK";
    case "medium":
      return "MEDIUM RISK";
    case "low":
      return "LOW RISK";
  }
}

export function getCrimeTypeLabel(
  crimeType: "harassment" | "unsafe_area" | "violence" | "suspicious" | "other"
): string {
  switch (crimeType) {
    case "harassment":
      return "Harassment";
    case "unsafe_area":
      return "Unsafe Area";
    case "violence":
      return "Violence";
    case "suspicious":
      return "Suspicious";
    case "other":
      return "Other";
  }
}

export function formatTimestamp(ts: string): string {
  const date = new Date(ts);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 1) return "Just now";
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export function calculateSafetyScore(incidents: Incident[]): number {
  if (incidents.length === 0) return 90;
  const recentIncidents = incidents.filter((i) => {
    const diffMs = Date.now() - new Date(i.timestamp).getTime();
    return diffMs < 7 * 24 * 60 * 60 * 1000;
  });
  if (recentIncidents.length === 0) return 85;
  const avgRisk =
    recentIncidents.reduce((s, i) => s + i.risk_score, 0) / recentIncidents.length;
  const densityPenalty = Math.min(20, recentIncidents.length * 0.5);
  return Math.max(0, Math.min(100, Math.round((1 - avgRisk) * 100 - densityPenalty)));
}

export function getScoreColor(score: number): string {
  if (score >= 70) return "#00E676";
  if (score >= 45) return "#FFB800";
  return "#FF3B5C";
}

export function getScoreLabel(score: number): string {
  if (score >= 70) return "SAFE";
  if (score >= 45) return "CAUTION";
  return "DANGER";
}

export function getNightRiskLevel(incidents: Incident[]): "high" | "medium" | "low" {
  const nightIncidents = incidents.filter((i) => {
    const hour = new Date(i.timestamp).getHours();
    return hour >= 20 || hour <= 5;
  });
  if (nightIncidents.length === 0) return "low";
  const avgScore =
    nightIncidents.reduce((s, i) => s + i.risk_score, 0) / nightIncidents.length;
  if (avgScore > 0.65) return "high";
  if (avgScore > 0.4) return "medium";
  return "low";
}
