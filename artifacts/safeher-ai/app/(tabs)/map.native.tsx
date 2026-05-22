import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useRef, useState } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Circle, Marker } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSafety } from "@/context/SafetyContext";
import { useColors } from "@/hooks/useColors";
import { useLocation } from "@/hooks/useLocation";
import { Cluster, clusterIncidents, getClusterColor, getDangerZones } from "@/utils/clustering";
import { HOSPITALS, POLICE_STATIONS } from "@/utils/dataset";
import { getRiskColor } from "@/utils/riskUtils";

type MapLayer = "clusters" | "incidents" | "heatmap";

export default function MapScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { incidents } = useSafety();
  const { location } = useLocation();
  const mapRef = useRef<MapView>(null);
  const [selectedLayer, setSelectedLayer] = useState<MapLayer>("clusters");
  const [showHospitals, setShowHospitals] = useState(true);
  const [showPolice, setShowPolice] = useState(true);
  const [selectedCluster, setSelectedCluster] = useState<Cluster | null>(null);

  const clusters = useMemo(() => clusterIncidents(incidents), [incidents]);

  const initialRegion = {
    latitude: location?.latitude ?? 22.5726,
    longitude: location?.longitude ?? 88.3399,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  const centerOnUser = () => {
    if (location && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
        customMapStyle={darkMapStyle}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {(selectedLayer === "clusters" || selectedLayer === "heatmap") &&
          clusters.map((cluster) => (
            <React.Fragment key={cluster.id}>
              <Circle
                center={{ latitude: cluster.latitude, longitude: cluster.longitude }}
                radius={cluster.radius}
                fillColor={getClusterColor(cluster.risk_level) + (selectedLayer === "heatmap" ? "44" : "33")}
                strokeColor={getClusterColor(cluster.risk_level) + "88"}
                strokeWidth={selectedLayer === "heatmap" ? 0 : 1}
              />
              {selectedLayer === "clusters" && (
                <Marker
                  coordinate={{ latitude: cluster.latitude, longitude: cluster.longitude }}
                  onPress={() => setSelectedCluster(cluster)}
                  anchor={{ x: 0.5, y: 0.5 }}
                >
                  <View style={[styles.clusterPin, { backgroundColor: getClusterColor(cluster.risk_level), borderColor: getClusterColor(cluster.risk_level) + "99" }]}>
                    <Text style={styles.clusterCount}>{cluster.count}</Text>
                  </View>
                </Marker>
              )}
            </React.Fragment>
          ))}

        {selectedLayer === "incidents" &&
          incidents.slice(0, 100).map((incident) => (
            <Marker
              key={incident.id}
              coordinate={{ latitude: incident.latitude, longitude: incident.longitude }}
              anchor={{ x: 0.5, y: 0.5 }}
            >
              <View style={[styles.incidentDot, { backgroundColor: getRiskColor(incident.risk_level) }]} />
            </Marker>
          ))}

        {showHospitals &&
          HOSPITALS.map((h) => (
            <Marker
              key={h.id}
              coordinate={{ latitude: h.latitude, longitude: h.longitude }}
              title={h.name}
              description={h.address}
            >
              <View style={[styles.servicePin, { backgroundColor: "#00E676" }]}>
                <Ionicons name="medkit" size={14} color="#0A0D14" />
              </View>
            </Marker>
          ))}

        {showPolice &&
          POLICE_STATIONS.map((p) => (
            <Marker
              key={p.id}
              coordinate={{ latitude: p.latitude, longitude: p.longitude }}
              title={p.name}
              description={p.address}
            >
              <View style={[styles.servicePin, { backgroundColor: "#00D1FF" }]}>
                <Ionicons name="shield" size={14} color="#0A0D14" />
              </View>
            </Marker>
          ))}
      </MapView>

      {/* Top Controls */}
      <View style={[styles.topBar, { top: insets.top + 8 }]}>
        <View style={styles.layerRow}>
          {(["clusters", "incidents", "heatmap"] as MapLayer[]).map((layer) => (
            <TouchableOpacity
              key={layer}
              style={[
                styles.layerBtn,
                { backgroundColor: selectedLayer === layer ? colors.primary : colors.glassBg },
              ]}
              onPress={() => setSelectedLayer(layer)}
            >
              <Text style={[styles.layerBtnText, { color: selectedLayer === layer ? "#fff" : colors.mutedForeground }]}>
                {layer.charAt(0).toUpperCase() + layer.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Right Controls */}
      <View style={[styles.rightControls, { top: insets.top + 70 }]}>
        <TouchableOpacity
          style={[styles.controlBtn, { backgroundColor: showHospitals ? "#00E67688" : colors.glassBg }]}
          onPress={() => setShowHospitals((v) => !v)}
        >
          <Ionicons name="medkit" size={18} color={showHospitals ? "#fff" : colors.mutedForeground} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.controlBtn, { backgroundColor: showPolice ? "#00D1FF88" : colors.glassBg }]}
          onPress={() => setShowPolice((v) => !v)}
        >
          <Ionicons name="shield" size={18} color={showPolice ? "#fff" : colors.mutedForeground} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.controlBtn, { backgroundColor: colors.glassBg }]}
          onPress={centerOnUser}
        >
          <Ionicons name="locate" size={18} color={colors.accent} />
        </TouchableOpacity>
      </View>

      {/* Cluster Info Panel */}
      {selectedCluster && (
        <View style={[styles.clusterPanel, { backgroundColor: colors.card, borderColor: getClusterColor(selectedCluster.risk_level) }]}>
          <TouchableOpacity style={styles.closePanelBtn} onPress={() => setSelectedCluster(null)}>
            <Ionicons name="close" size={18} color={colors.mutedForeground} />
          </TouchableOpacity>
          <Text style={[styles.panelTitle, { color: colors.foreground }]}>Cluster Analysis</Text>
          <View style={styles.panelRow}>
            <View style={[styles.panelBadge, { backgroundColor: getClusterColor(selectedCluster.risk_level) + "33" }]}>
              <Text style={[styles.panelBadgeText, { color: getClusterColor(selectedCluster.risk_level) }]}>
                {selectedCluster.risk_level.toUpperCase()} RISK
              </Text>
            </View>
            <Text style={[styles.panelStat, { color: colors.mutedForeground }]}>{selectedCluster.count} incidents</Text>
          </View>
          <Text style={[styles.panelStat, { color: colors.mutedForeground }]}>
            Avg Risk Score: {Math.round(selectedCluster.avg_risk_score * 100)}%
          </Text>
        </View>
      )}

      {/* Legend */}
      <View style={[styles.legend, { backgroundColor: colors.glassBg, bottom: insets.bottom + 80 }]}>
        {[{ color: "#FF3B5C", label: "High" }, { color: "#FFB800", label: "Med" }, { color: "#00E676", label: "Low" }].map((item) => (
          <View key={item.label} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: item.color }]} />
            <Text style={[styles.legendLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
          </View>
        ))}
        <View style={styles.legendSep} />
        <Ionicons name="medkit" size={12} color="#00E676" />
        <Text style={[styles.legendLabel, { color: colors.mutedForeground }]}>Hospital</Text>
        <Ionicons name="shield" size={12} color="#00D1FF" />
        <Text style={[styles.legendLabel, { color: colors.mutedForeground }]}>Police</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { position: "absolute", left: 12, right: 12, zIndex: 10 },
  layerRow: { flexDirection: "row", gap: 6 },
  layerBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  layerBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  rightControls: { position: "absolute", right: 12, zIndex: 10, gap: 8 },
  controlBtn: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  clusterPin: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", borderWidth: 2 },
  clusterCount: { color: "#fff", fontSize: 11, fontFamily: "Inter_700Bold" },
  incidentDot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1.5, borderColor: "rgba(255,255,255,0.5)" },
  servicePin: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "rgba(255,255,255,0.4)" },
  clusterPanel: { position: "absolute", bottom: 100, left: 16, right: 16, borderRadius: 16, padding: 16, borderWidth: 1.5, gap: 8 },
  closePanelBtn: { position: "absolute", top: 12, right: 12 },
  panelTitle: { fontSize: 15, fontFamily: "Inter_700Bold" },
  panelRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  panelBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  panelBadgeText: { fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  panelStat: { fontSize: 12, fontFamily: "Inter_400Regular" },
  legend: { position: "absolute", left: 16, flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendLabel: { fontSize: 10, fontFamily: "Inter_400Regular" },
  legendSep: { width: 1, height: 12, backgroundColor: "rgba(255,255,255,0.15)" },
});

const darkMapStyle = [
  { elementType: "geometry", stylers: [{ color: "#0A0D14" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8B9BB4" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0A0D14" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#1A2035" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#1E2A3A" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0A1628" }] },
  { featureType: "poi", elementType: "geometry", stylers: [{ color: "#0F1520" }] },
  { featureType: "transit", elementType: "geometry", stylers: [{ color: "#141822" }] },
  { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#1E2A3A" }] },
];
