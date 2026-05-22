import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useSafety } from "@/context/SafetyContext";
import { clusterIncidents, getDangerZones } from "@/utils/clustering";

export default function MapScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { incidents } = useSafety();
  const clusters = clusterIncidents(incidents);
  const dangerZones = getDangerZones(clusters);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + 67 }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>Live Risk Map</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Open on Android or iOS for full interactive map
        </Text>
      </View>

      <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Ionicons name="map" size={32} color={colors.accent} />
        <Text style={[styles.infoTitle, { color: colors.foreground }]}>
          Interactive Map Available on Device
        </Text>
        <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
          Scan the QR code with Expo Go to see live risk heatmaps, clusters, hospitals and police stations on your Android or iOS device.
        </Text>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Cluster Summary</Text>
      {clusters.slice(0, 8).map((c) => {
        const color = c.risk_level === "high" ? "#FF3B5C" : c.risk_level === "medium" ? "#FFB800" : "#00E676";
        return (
          <View key={c.id} style={[styles.clusterRow, { backgroundColor: colors.card, borderColor: colors.border, borderLeftColor: color }]}>
            <View style={[styles.clusterDot, { backgroundColor: color }]} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.clusterCoord, { color: colors.foreground }]}>
                {c.latitude.toFixed(4)}, {c.longitude.toFixed(4)}
              </Text>
              <Text style={[styles.clusterSub, { color: colors.mutedForeground }]}>
                {c.count} incidents · {Math.round(c.avg_risk_score * 100)}% avg risk
              </Text>
            </View>
            <View style={[styles.riskBadge, { backgroundColor: color + "22" }]}>
              <Text style={[styles.riskBadgeText, { color }]}>{c.risk_level.toUpperCase()}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16 },
  header: { marginBottom: 16 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 4 },
  infoCard: { borderRadius: 16, borderWidth: 1, padding: 24, alignItems: "center", gap: 12, marginBottom: 20 },
  infoTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  infoText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginBottom: 10 },
  clusterRow: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 12, borderWidth: 1, borderLeftWidth: 3, marginBottom: 8, gap: 10 },
  clusterDot: { width: 10, height: 10, borderRadius: 5 },
  clusterCoord: { fontSize: 13, fontFamily: "Inter_500Medium" },
  clusterSub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  riskBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  riskBadgeText: { fontSize: 10, fontFamily: "Inter_700Bold" },
});
