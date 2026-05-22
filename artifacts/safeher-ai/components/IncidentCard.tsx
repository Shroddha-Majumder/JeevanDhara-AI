import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Incident } from "@/utils/dataset";
import { getCrimeTypeLabel, getRiskColor, getRiskLabel, formatTimestamp } from "@/utils/riskUtils";
import { useColors } from "@/hooks/useColors";

interface IncidentCardProps {
  incident: Incident;
}

const CRIME_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  harassment: "warning",
  unsafe_area: "alert-circle",
  violence: "skull",
  suspicious: "eye",
  other: "information-circle",
};

export default function IncidentCard({ incident }: IncidentCardProps) {
  const colors = useColors();
  const riskColor = getRiskColor(incident.risk_level);
  const icon = CRIME_ICONS[incident.crime_type] || "warning";

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderLeftColor: riskColor }]}>
      <View style={[styles.iconWrap, { backgroundColor: riskColor + "22" }]}>
        <Ionicons name={icon} size={18} color={riskColor} />
      </View>
      <View style={styles.content}>
        <View style={styles.row}>
          <Text style={[styles.crimeType, { color: colors.foreground }]}>
            {getCrimeTypeLabel(incident.crime_type)}
          </Text>
          <View style={[styles.badge, { backgroundColor: riskColor + "22" }]}>
            <Text style={[styles.badgeText, { color: riskColor }]}>
              {getRiskLabel(incident.risk_level)}
            </Text>
          </View>
        </View>
        {incident.description ? (
          <Text style={[styles.description, { color: colors.mutedForeground }]} numberOfLines={2}>
            {incident.description}
          </Text>
        ) : null}
        <View style={styles.row}>
          <Text style={[styles.time, { color: colors.mutedForeground }]}>
            {formatTimestamp(incident.timestamp)}
          </Text>
          <Text style={[styles.score, { color: colors.mutedForeground }]}>
            Risk: {Math.round(incident.risk_score * 100)}%
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    padding: 14,
    borderRadius: 12,
    borderLeftWidth: 3,
    gap: 12,
    marginBottom: 8,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    gap: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  crimeType: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  description: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 16,
  },
  time: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  score: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
});
