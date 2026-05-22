import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import * as Linking from "expo-linking";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSafety } from "@/context/SafetyContext";
import { useColors } from "@/hooks/useColors";
import { useLocation } from "@/hooks/useLocation";

const EMERGENCY_NUMBERS = [
  { label: "Police", number: "100", icon: "shield", color: "#00D1FF" },
  { label: "Ambulance", number: "108", icon: "medkit", color: "#00E676" },
  { label: "Women Helpline", number: "1091", icon: "woman", color: "#FF3B5C" },
  { label: "Fire", number: "101", icon: "flame", color: "#FF8C00" },
  { label: "Disaster", number: "1078", icon: "warning", color: "#FFB800" },
];

export default function EmergencyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { sosActive, activateSOS, deactivateSOS, emergencyContacts } = useSafety();
  const { location } = useLocation();
  const pulse = useRef(new Animated.Value(1)).current;
  const [countdown, setCountdown] = useState<number | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (sosActive) {
      const anim = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.08, duration: 500, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 500, useNativeDriver: true }),
        ])
      );
      anim.start();
      return () => anim.stop();
    } else {
      pulse.setValue(1);
    }
  }, [sosActive]);

  const startCountdown = () => {
    if (sosActive) {
      Alert.alert("Deactivate SOS?", "Are you safe now?", [
        { text: "Cancel", style: "cancel" },
        { text: "Yes, Deactivate", style: "destructive", onPress: () => { deactivateSOS(); setCountdown(null); } },
      ]);
      return;
    }
    setCountdown(5);
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(countdownRef.current!);
          activateSOS();
          if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          Alert.alert("SOS Activated", "Emergency services notified. Location is being shared.");
          return null;
        }
        if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        return prev - 1;
      });
    }, 1000);
  };

  const cancelCountdown = () => {
    if (countdownRef.current) clearInterval(countdownRef.current);
    setCountdown(null);
  };

  const callNumber = (num: string) => {
    Linking.openURL(`tel:${num}`);
  };

  const shareLocation = () => {
    const lat = location?.latitude ?? 22.5726;
    const lng = location?.longitude ?? 88.3399;
    const url = `https://maps.google.com/?q=${lat},${lng}`;
    Linking.openURL(url);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient colors={["#1A0008", "#0A0D14", "#0A0D14"]} style={StyleSheet.absoluteFill} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 20) }]}
      >
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>Emergency</Text>
        <Text style={[styles.pageSubtitle, { color: colors.mutedForeground }]}>
          One-tap emergency activation
        </Text>

        {/* SOS Status */}
        {sosActive && (
          <Animated.View
            style={[
              styles.activeBanner,
              { backgroundColor: colors.danger + "22", borderColor: colors.danger, transform: [{ scale: pulse }] },
            ]}
          >
            <View style={[styles.pulsingDot, { backgroundColor: colors.danger }]} />
            <Text style={[styles.activeBannerText, { color: colors.danger }]}>
              SOS ACTIVE — BROADCASTING LOCATION
            </Text>
          </Animated.View>
        )}

        {/* Big SOS Trigger */}
        <View style={styles.sosContainer}>
          {countdown !== null ? (
            <View style={styles.countdownWrapper}>
              <View style={[styles.countdownCircle, { borderColor: colors.danger }]}>
                <Text style={[styles.countdownNum, { color: colors.danger }]}>{countdown}</Text>
                <Text style={[styles.countdownLabel, { color: colors.mutedForeground }]}>Activating SOS</Text>
              </View>
              <TouchableOpacity
                style={[styles.cancelBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={cancelCountdown}
              >
                <Text style={[styles.cancelBtnText, { color: colors.foreground }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              onPress={startCountdown}
              activeOpacity={0.85}
              style={[
                styles.bigSosBtn,
                {
                  backgroundColor: sosActive ? "#CC0022" : colors.danger,
                  shadowColor: colors.danger,
                },
              ]}
            >
              <Ionicons name={sosActive ? "radio" : "alert-circle"} size={40} color="#fff" />
              <Text style={styles.bigSosText}>{sosActive ? "DEACTIVATE" : "SOS"}</Text>
              <Text style={styles.bigSosSubtext}>
                {sosActive ? "Tap to turn off" : "Hold 5 sec to activate"}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Quick Actions */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={shareLocation}
          >
            <View style={[styles.actionIcon, { backgroundColor: colors.accent + "22" }]}>
              <Ionicons name="location" size={22} color={colors.accent} />
            </View>
            <Text style={[styles.actionLabel, { color: colors.foreground }]}>Share Location</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => callNumber("1091")}
          >
            <View style={[styles.actionIcon, { backgroundColor: colors.primary + "22" }]}>
              <Ionicons name="call" size={22} color={colors.primary} />
            </View>
            <Text style={[styles.actionLabel, { color: colors.foreground }]}>Women Helpline</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => callNumber("100")}
          >
            <View style={[styles.actionIcon, { backgroundColor: "#00D1FF22" }]}>
              <Ionicons name="shield" size={22} color="#00D1FF" />
            </View>
            <Text style={[styles.actionLabel, { color: colors.foreground }]}>Call Police</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => callNumber("108")}
          >
            <View style={[styles.actionIcon, { backgroundColor: "#00E67622" }]}>
              <Ionicons name="medkit" size={22} color="#00E676" />
            </View>
            <Text style={[styles.actionLabel, { color: colors.foreground }]}>Ambulance</Text>
          </TouchableOpacity>
        </View>

        {/* Emergency Numbers */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Emergency Numbers</Text>
        {EMERGENCY_NUMBERS.map((en) => (
          <TouchableOpacity
            key={en.number}
            style={[styles.numberCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => callNumber(en.number)}
          >
            <View style={[styles.numberIcon, { backgroundColor: en.color + "22" }]}>
              <Ionicons name={en.icon as any} size={20} color={en.color} />
            </View>
            <Text style={[styles.numberLabel, { color: colors.foreground }]}>{en.label}</Text>
            <View style={[styles.numberBadge, { backgroundColor: en.color + "33" }]}>
              <Text style={[styles.numberText, { color: en.color }]}>{en.number}</Text>
            </View>
            <Ionicons name="call" size={18} color={en.color} />
          </TouchableOpacity>
        ))}

        {/* Emergency Contacts */}
        {emergencyContacts.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>My Emergency Contacts</Text>
            {emergencyContacts.map((contact) => (
              <TouchableOpacity
                key={contact.id}
                style={[styles.numberCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => callNumber(contact.phone)}
              >
                <View style={[styles.numberIcon, { backgroundColor: colors.primary + "22" }]}>
                  <Ionicons name="person" size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.numberLabel, { color: colors.foreground }]}>{contact.name}</Text>
                  <Text style={[styles.numberSub, { color: colors.mutedForeground }]}>{contact.relation}</Text>
                </View>
                <Ionicons name="call" size={18} color={colors.primary} />
              </TouchableOpacity>
            ))}
          </>
        )}

        {/* Location Display */}
        <View style={[styles.locationCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="location" size={18} color={colors.accent} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.locationTitle, { color: colors.foreground }]}>Current Location</Text>
            <Text style={[styles.locationCoords, { color: colors.mutedForeground }]}>
              {location
                ? `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`
                : "Howrah Maidan, West Bengal"}
            </Text>
          </View>
          <View style={[styles.locationStatus, { backgroundColor: colors.safe + "33" }]}>
            <Text style={[styles.locationStatusText, { color: colors.safe }]}>LIVE</Text>
          </View>
        </View>

        <View style={{ height: Platform.OS === "web" ? 100 : 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 16 },
  pageTitle: { fontSize: 24, fontFamily: "Inter_700Bold", marginBottom: 4 },
  pageSubtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 16 },
  activeBanner: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderRadius: 12, borderWidth: 1.5, marginBottom: 16 },
  pulsingDot: { width: 8, height: 8, borderRadius: 4 },
  activeBannerText: { fontSize: 12, fontFamily: "Inter_700Bold", letterSpacing: 0.8, flex: 1 },
  sosContainer: { alignItems: "center", paddingVertical: 20 },
  bigSosBtn: {
    width: 180, height: 180, borderRadius: 90,
    alignItems: "center", justifyContent: "center",
    gap: 4, shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8, shadowRadius: 30, elevation: 20,
  },
  bigSosText: { color: "#fff", fontSize: 28, fontFamily: "Inter_700Bold", letterSpacing: 3 },
  bigSosSubtext: { color: "rgba(255,255,255,0.6)", fontSize: 10, fontFamily: "Inter_500Medium" },
  countdownWrapper: { alignItems: "center", gap: 20 },
  countdownCircle: { width: 180, height: 180, borderRadius: 90, borderWidth: 4, alignItems: "center", justifyContent: "center", gap: 4 },
  countdownNum: { fontSize: 64, fontFamily: "Inter_700Bold" },
  countdownLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  cancelBtn: { paddingHorizontal: 32, paddingVertical: 12, borderRadius: 24, borderWidth: 1 },
  cancelBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginBottom: 10, marginTop: 8 },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 16 },
  actionCard: { width: "47%", padding: 16, borderRadius: 14, borderWidth: 1, gap: 10, alignItems: "flex-start" },
  actionIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  actionLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  numberCard: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 8 },
  numberIcon: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  numberLabel: { flex: 1, fontSize: 14, fontFamily: "Inter_600SemiBold" },
  numberSub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  numberBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
  numberText: { fontSize: 15, fontFamily: "Inter_700Bold" },
  locationCard: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 12, borderWidth: 1, marginTop: 8 },
  locationTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  locationCoords: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  locationStatus: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  locationStatusText: { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 1 },
});
