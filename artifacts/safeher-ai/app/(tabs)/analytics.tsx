import { Ionicons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import StatCard from "@/components/StatCard";
import { useSafety } from "@/context/SafetyContext";
import { useColors } from "@/hooks/useColors";
import { clusterIncidents, getDangerZones } from "@/utils/clustering";
import { calculateSafetyScore, getScoreColor, getScoreLabel, getNightRiskLevel, getRiskColor } from "@/utils/riskUtils";

function BarRow({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const colors = useColors();
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <View style={barStyles.row}>
      <Text style={[barStyles.label, { color: colors.mutedForeground }]}>{label}</Text>
      <View style={[barStyles.track, { backgroundColor: colors.muted }]}>
        <View style={[barStyles.fill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
      <Text style={[barStyles.value, { color: colors.foreground }]}>{value}</Text>
    </View>
  );
}

const barStyles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 },
  label: { width: 90, fontSize: 12, fontFamily: "Inter_400Regular" },
  track: { flex: 1, height: 6, borderRadius: 3, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 3 },
  value: { width: 32, fontSize: 12, fontFamily: "Inter_600SemiBold", textAlign: "right" },
});

export default function AnalyticsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { incidents, userReports } = useSafety();

  const stats = useMemo(() => {
    const high = incidents.filter((i) => i.risk_level === "high").length;
    const medium = incidents.filter((i) => i.risk_level === "medium").length;
    const low = incidents.filter((i) => i.risk_level === "low").length;

    const typeCounts: Record<string, number> = {};
    for (const i of incidents) {
      typeCounts[i.crime_type] = (typeCounts[i.crime_type] || 0) + 1;
    }

    const clusters = clusterIncidents(incidents);
    const dangerZones = getDangerZones(clusters);
    const safetyScore = calculateSafetyScore(incidents);
    const nightRisk = getNightRiskLevel(incidents);

    const today = new Date();
    const weeklyData: Record<string, number> = {};
    for (let d = 6; d >= 0; d--) {
      const date = new Date(today);
      date.setDate(today.getDate() - d);
      const key = date.toLocaleDateString("en", { weekday: "short" });
      weeklyData[key] = 0;
    }
    for (const i of incidents) {
      const d = new Date(i.timestamp);
      const diff = Math.floor((today.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
      if (diff < 7) {
        const key = d.toLocaleDateString("en", { weekday: "short" });
        weeklyData[key] = (weeklyData[key] || 0) + 1;
      }
    }

    return {
      high, medium, low, typeCounts, clusters, dangerZones,
      safetyScore, nightRisk, weeklyData,
      maxWeekly: Math.max(...Object.values(weeklyData), 1),
    };
  }, [incidents]);

  const nightColor = getRiskColor(stats.nightRisk);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16) }]}
      >
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>Analytics</Text>
        <Text style={[styles.pageSubtitle, { color: colors.mutedForeground }]}>
          AI-powered risk intelligence for Howrah area
        </Text>

        {/* Score Cards */}
        <View style={styles.statsGrid}>
          <StatCard
            label="Safety Score"
            value={`${stats.safetyScore}%`}
            icon="shield-checkmark"
            color={getScoreColor(stats.safetyScore)}
            subtitle={getScoreLabel(stats.safetyScore)}
          />
          <StatCard
            label="Danger Zones"
            value={stats.dangerZones.length}
            icon="warning"
            color={colors.danger}
            subtitle="Active clusters"
          />
        </View>
        <View style={styles.statsGrid}>
          <StatCard
            label="Total Incidents"
            value={incidents.length}
            icon="document-text"
            color={colors.accent}
            subtitle="Dataset records"
          />
          <StatCard
            label="Your Reports"
            value={userReports.length}
            icon="create"
            color={colors.primary}
            subtitle="Community reports"
          />
        </View>

        {/* Night Safety */}
        <View style={[styles.nightCard, { backgroundColor: colors.card, borderColor: nightColor }]}>
          <Ionicons name="moon" size={20} color={nightColor} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.nightTitle, { color: colors.foreground }]}>Night Safety Rating</Text>
            <Text style={[styles.nightSubtitle, { color: colors.mutedForeground }]}>
              Based on incidents between 8PM–5AM
            </Text>
          </View>
          <View style={[styles.nightBadge, { backgroundColor: nightColor + "33" }]}>
            <Text style={[styles.nightBadgeText, { color: nightColor }]}>
              {stats.nightRisk.toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Risk Breakdown */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Risk Breakdown</Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <BarRow label="High Risk" value={stats.high} max={incidents.length} color="#FF3B5C" />
          <BarRow label="Medium Risk" value={stats.medium} max={incidents.length} color="#FFB800" />
          <BarRow label="Low Risk" value={stats.low} max={incidents.length} color="#00E676" />
        </View>

        {/* Crime Type Breakdown */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Incident Types</Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {Object.entries(stats.typeCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([type, count]) => (
              <BarRow
                key={type}
                label={type.charAt(0).toUpperCase() + type.slice(1).replace("_", " ")}
                value={count}
                max={incidents.length}
                color={colors.accent}
              />
            ))}
        </View>

        {/* Weekly Activity */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Weekly Activity</Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.barChart}>
            {Object.entries(stats.weeklyData).map(([day, count]) => {
              const height = stats.maxWeekly > 0 ? (count / stats.maxWeekly) * 80 : 4;
              return (
                <View key={day} style={styles.barColumn}>
                  <Text style={[styles.barValue, { color: colors.mutedForeground }]}>{count}</Text>
                  <View style={[styles.bar, { height, backgroundColor: colors.primary }]} />
                  <Text style={[styles.barDay, { color: colors.mutedForeground }]}>{day}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Danger Zones */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Top Danger Zones</Text>
        {stats.dangerZones.slice(0, 5).map((zone, idx) => (
          <View key={zone.id} style={[styles.zoneCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.zoneRank, { backgroundColor: colors.danger + "22" }]}>
              <Text style={[styles.zoneRankText, { color: colors.danger }]}>#{idx + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.zoneCoord, { color: colors.foreground }]}>
                {zone.latitude.toFixed(4)}, {zone.longitude.toFixed(4)}
              </Text>
              <Text style={[styles.zoneDetails, { color: colors.mutedForeground }]}>
                {zone.count} incidents · Avg risk {Math.round(zone.avg_risk_score * 100)}%
              </Text>
            </View>
            <View style={[styles.zoneBadge, { backgroundColor: "#FF3B5C33" }]}>
              <Text style={[styles.zoneBadgeText, { color: "#FF3B5C" }]}>DANGER</Text>
            </View>
          </View>
        ))}

        {stats.dangerZones.length === 0 && (
          <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="checkmark-circle" size={28} color={colors.safe} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No active danger zones</Text>
          </View>
        )}

        <View style={{ height: Platform.OS === "web" ? 100 : 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 16 },
  pageTitle: { fontSize: 24, fontFamily: "Inter_700Bold", marginBottom: 4 },
  pageSubtitle: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18, marginBottom: 16 },
  statsGrid: { flexDirection: "row", gap: 10, marginBottom: 10 },
  nightCard: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 14, borderWidth: 1.5, marginBottom: 16 },
  nightTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  nightSubtitle: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  nightBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  nightBadgeText: { fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginBottom: 10, marginTop: 8 },
  card: { borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 16 },
  barChart: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", height: 120, paddingTop: 20 },
  barColumn: { alignItems: "center", flex: 1, justifyContent: "flex-end", gap: 4 },
  bar: { width: 20, borderRadius: 4, minHeight: 4 },
  barDay: { fontSize: 10, fontFamily: "Inter_400Regular" },
  barValue: { fontSize: 9, fontFamily: "Inter_400Regular" },
  zoneCard: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 8, gap: 12 },
  zoneRank: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  zoneRankText: { fontSize: 13, fontFamily: "Inter_700Bold" },
  zoneCoord: { fontSize: 13, fontFamily: "Inter_500Medium" },
  zoneDetails: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  zoneBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  zoneBadgeText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  emptyCard: { alignItems: "center", padding: 24, borderRadius: 12, borderWidth: 1, gap: 8 },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular" },
});
