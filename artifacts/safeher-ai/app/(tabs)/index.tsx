import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import SOSButton from "@/components/SOSButton";
import StatCard from "@/components/StatCard";
import { useSafety } from "@/context/SafetyContext";
import { useColors } from "@/hooks/useColors";
import { HOSPITALS, POLICE_STATIONS } from "@/utils/dataset";
import { calculateSafetyScore, getScoreColor, getScoreLabel } from "@/utils/riskUtils";

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { incidents, emergencyContacts, addEmergencyContact, sosActive, activateSOS, deactivateSOS, safetyScore } = useSafety();
  const [contactModal, setContactModal] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactRelation, setContactRelation] = useState("");
  const [ambulanceModal, setAmbulanceModal] = useState(false);

  const highRiskCount = incidents.filter((i) => i.risk_level === "high").length;
  const mediumRiskCount = incidents.filter((i) => i.risk_level === "medium").length;
  const scoreColor = getScoreColor(safetyScore);
  const scoreLabel = getScoreLabel(safetyScore);

  const handleSOS = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
    if (sosActive) {
      Alert.alert("Deactivate SOS?", "Are you safe now?", [
        { text: "Cancel", style: "cancel" },
        { text: "Yes, I'm Safe", onPress: deactivateSOS, style: "destructive" },
      ]);
    } else {
      activateSOS();
      Alert.alert(
        "SOS Activated",
        "Emergency contacts will be notified and recording has started.",
        [{ text: "Cancel SOS", onPress: deactivateSOS, style: "destructive" }, { text: "Keep Active" }]
      );
    }
  };

  const callNumber = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  const saveContact = () => {
    if (!contactName || !contactPhone) return;
    addEmergencyContact({ name: contactName, phone: contactPhone, relation: contactRelation || "Contact" });
    setContactName("");
    setContactPhone("");
    setContactRelation("");
    setContactModal(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={["#0A0D14", "#0F1520", "#0A0D14"]}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16) }]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>Women Safety</Text>
            <Text style={[styles.appName, { color: colors.foreground }]}>SafeHer AI</Text>
          </View>
          <View style={[styles.scoreCircle, { borderColor: scoreColor }]}>
            <Text style={[styles.scoreNum, { color: scoreColor }]}>{safetyScore}</Text>
            <Text style={[styles.scoreText, { color: scoreColor }]}>{scoreLabel}</Text>
          </View>
        </View>

        {/* Status Banner */}
        {sosActive && (
          <View style={[styles.sosBanner, { backgroundColor: colors.danger + "22", borderColor: colors.danger }]}>
            <Ionicons name="radio" size={16} color={colors.danger} />
            <Text style={[styles.sosBannerText, { color: colors.danger }]}>SOS ACTIVE — Broadcasting Location</Text>
          </View>
        )}

        {/* SOS Button */}
        <View style={styles.sosSection}>
          <SOSButton size={100} onPress={handleSOS} />
          <Text style={[styles.sosTip, { color: colors.mutedForeground }]}>
            {sosActive ? "Tap to deactivate emergency" : "Tap to activate SOS emergency"}
          </Text>
        </View>

        {/* Quick Stats */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Area Overview</Text>
        <View style={styles.statsRow}>
          <StatCard label="High Risk Zones" value={highRiskCount} icon="warning" color={colors.danger} subtitle="Active alerts" />
          <StatCard label="Medium Risk" value={mediumRiskCount} icon="alert-circle" color={colors.warning} subtitle="Monitor closely" />
        </View>
        <View style={styles.statsRow}>
          <StatCard label="Total Reports" value={incidents.length} icon="document-text" color={colors.accent} subtitle="Dataset loaded" />
          <StatCard label="Safety Score" value={safetyScore + "%"} icon="shield-checkmark" color={scoreColor} subtitle={scoreLabel} />
        </View>

        {/* Nearby Hospitals */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Nearby Hospitals</Text>
          <TouchableOpacity onPress={() => setAmbulanceModal(true)}>
            <Text style={[styles.seeAll, { color: colors.accent }]}>Book Ambulance</Text>
          </TouchableOpacity>
        </View>
        {HOSPITALS.map((h) => (
          <TouchableOpacity
            key={h.id}
            style={[styles.serviceCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => callNumber(h.phone)}
          >
            <View style={[styles.serviceIcon, { backgroundColor: "#00E67622" }]}>
              <Ionicons name="medkit" size={20} color={colors.safe} />
            </View>
            <View style={styles.serviceInfo}>
              <Text style={[styles.serviceName, { color: colors.foreground }]}>{h.name}</Text>
              <Text style={[styles.serviceAddress, { color: colors.mutedForeground }]}>{h.address}</Text>
            </View>
            <Ionicons name="call" size={18} color={colors.safe} />
          </TouchableOpacity>
        ))}

        {/* Nearby Police */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Police Stations</Text>
        {POLICE_STATIONS.map((p) => (
          <TouchableOpacity
            key={p.id}
            style={[styles.serviceCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => callNumber(p.phone)}
          >
            <View style={[styles.serviceIcon, { backgroundColor: "#00D1FF22" }]}>
              <Ionicons name="shield" size={20} color={colors.accent} />
            </View>
            <View style={styles.serviceInfo}>
              <Text style={[styles.serviceName, { color: colors.foreground }]}>{p.name}</Text>
              <Text style={[styles.serviceAddress, { color: colors.mutedForeground }]}>{p.address}</Text>
            </View>
            <Ionicons name="call" size={18} color={colors.accent} />
          </TouchableOpacity>
        ))}

        {/* Emergency Contacts */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Emergency Contacts</Text>
          <TouchableOpacity onPress={() => setContactModal(true)}>
            <Ionicons name="add-circle" size={24} color={colors.accent} />
          </TouchableOpacity>
        </View>
        {emergencyContacts.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="people" size={28} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Add emergency contacts</Text>
          </View>
        ) : (
          emergencyContacts.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={[styles.serviceCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => callNumber(c.phone)}
            >
              <View style={[styles.serviceIcon, { backgroundColor: colors.primary + "22" }]}>
                <Ionicons name="person" size={18} color={colors.primary} />
              </View>
              <View style={styles.serviceInfo}>
                <Text style={[styles.serviceName, { color: colors.foreground }]}>{c.name}</Text>
                <Text style={[styles.serviceAddress, { color: colors.mutedForeground }]}>{c.relation} · {c.phone}</Text>
              </View>
              <Ionicons name="call" size={18} color={colors.primary} />
            </TouchableOpacity>
          ))
        )}

        <View style={{ height: Platform.OS === "web" ? 100 : 100 }} />
      </ScrollView>

      {/* Add Contact Modal */}
      <Modal visible={contactModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Add Emergency Contact</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              placeholder="Full Name"
              placeholderTextColor={colors.mutedForeground}
              value={contactName}
              onChangeText={setContactName}
            />
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              placeholder="Phone Number"
              placeholderTextColor={colors.mutedForeground}
              value={contactPhone}
              onChangeText={setContactPhone}
              keyboardType="phone-pad"
            />
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              placeholder="Relation (e.g. Mom, Sister)"
              placeholderTextColor={colors.mutedForeground}
              value={contactRelation}
              onChangeText={setContactRelation}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.btn, { backgroundColor: colors.muted }]} onPress={() => setContactModal(false)}>
                <Text style={[styles.btnText, { color: colors.foreground }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, { backgroundColor: colors.primary }]} onPress={saveContact}>
                <Text style={[styles.btnText, { color: "#fff" }]}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Ambulance Modal */}
      <Modal visible={ambulanceModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Book Ambulance</Text>
            <Text style={[styles.modalSubtitle, { color: colors.mutedForeground }]}>
              Select a hospital to call their ambulance service directly from Howrah Maidan area
            </Text>
            {HOSPITALS.map((h) => (
              <TouchableOpacity
                key={h.id}
                style={[styles.ambulanceOption, { backgroundColor: colors.muted, borderColor: colors.border }]}
                onPress={() => { callNumber(h.phone); setAmbulanceModal(false); }}
              >
                <Ionicons name="medkit" size={18} color={colors.safe} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.serviceName, { color: colors.foreground }]}>{h.name}</Text>
                  <Text style={[styles.serviceAddress, { color: colors.mutedForeground }]}>{h.address}</Text>
                </View>
                <Ionicons name="call" size={18} color={colors.safe} />
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={[styles.btn, { backgroundColor: colors.muted, marginTop: 8 }]} onPress={() => setAmbulanceModal(false)}>
              <Text style={[styles.btnText, { color: colors.foreground }]}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 16, gap: 0 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  greeting: { fontSize: 12, fontFamily: "Inter_500Medium", letterSpacing: 1 },
  appName: { fontSize: 26, fontFamily: "Inter_700Bold", marginTop: 2 },
  scoreCircle: { width: 56, height: 56, borderRadius: 28, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  scoreNum: { fontSize: 16, fontFamily: "Inter_700Bold" },
  scoreText: { fontSize: 8, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  sosBanner: { flexDirection: "row", alignItems: "center", gap: 8, padding: 10, borderRadius: 10, borderWidth: 1, marginBottom: 12 },
  sosBannerText: { fontSize: 12, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  sosSection: { alignItems: "center", paddingVertical: 12 },
  sosTip: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 8 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginTop: 16, marginBottom: 10 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 16, marginBottom: 10 },
  seeAll: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 10 },
  serviceCard: { flexDirection: "row", alignItems: "center", padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 8, gap: 12 },
  serviceIcon: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  serviceInfo: { flex: 1 },
  serviceName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  serviceAddress: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  emptyCard: { alignItems: "center", padding: 24, borderRadius: 12, borderWidth: 1, borderStyle: "dashed", gap: 8 },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" },
  modalCard: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, gap: 12 },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold", marginBottom: 4 },
  modalSubtitle: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18, marginBottom: 4 },
  input: { borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 15, fontFamily: "Inter_400Regular" },
  modalButtons: { flexDirection: "row", gap: 10, marginTop: 4 },
  btn: { flex: 1, padding: 14, borderRadius: 10, alignItems: "center" },
  btnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  ambulanceOption: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderRadius: 10, borderWidth: 1 },
});
