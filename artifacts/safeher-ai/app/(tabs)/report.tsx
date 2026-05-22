import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSafety, UserReport } from "@/context/SafetyContext";
import { useColors } from "@/hooks/useColors";
import { useLocation } from "@/hooks/useLocation";
import { getCrimeTypeLabel, getRiskColor, formatTimestamp } from "@/utils/riskUtils";

const CRIME_TYPES = [
  { value: "harassment", label: "Harassment", icon: "warning" },
  { value: "unsafe_area", label: "Unsafe Area", icon: "alert-circle" },
  { value: "violence", label: "Violence", icon: "skull" },
  { value: "suspicious", label: "Suspicious", icon: "eye" },
  { value: "other", label: "Other", icon: "information-circle" },
] as const;

const RISK_LEVELS = [
  { value: "high", label: "High Risk", color: "#FF3B5C" },
  { value: "medium", label: "Medium", color: "#FFB800" },
  { value: "low", label: "Low Risk", color: "#00E676" },
] as const;

export default function ReportScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addUserReport, userReports } = useSafety();
  const { location } = useLocation();

  const [crimeType, setCrimeType] = useState<UserReport["crime_type"]>("harassment");
  const [riskLevel, setRiskLevel] = useState<UserReport["risk_level"]>("medium");
  const [description, setDescription] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(true);

  const pickImage = async () => {
    if (Platform.OS === "web") {
      Alert.alert("Image upload available on device only");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const submitReport = async () => {
    if (!description.trim()) {
      Alert.alert("Description required", "Please describe the incident.");
      return;
    }
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setSubmitting(true);
    addUserReport({
      latitude: location?.latitude ?? 22.5726,
      longitude: location?.longitude ?? 88.3399,
      crime_type: crimeType,
      risk_level: riskLevel,
      description: description.trim(),
    });
    setTimeout(() => {
      setSubmitting(false);
      setDescription("");
      setImageUri(null);
      setCrimeType("harassment");
      setRiskLevel("medium");
      setShowForm(false);
      Alert.alert("Report Submitted", "Your incident report has been recorded. Thank you for keeping the community safe.");
      setTimeout(() => setShowForm(true), 100);
    }, 600);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16) }]}
      >
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>Report Incident</Text>
        <Text style={[styles.pageSubtitle, { color: colors.mutedForeground }]}>
          Help keep the community safe by reporting unsafe situations
        </Text>

        {showForm && (
          <View style={[styles.formCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {/* Crime Type */}
            <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Incident Type</Text>
            <View style={styles.typeGrid}>
              {CRIME_TYPES.map((ct) => (
                <TouchableOpacity
                  key={ct.value}
                  style={[
                    styles.typeChip,
                    {
                      backgroundColor: crimeType === ct.value ? colors.primary + "33" : colors.muted,
                      borderColor: crimeType === ct.value ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setCrimeType(ct.value)}
                >
                  <Ionicons
                    name={ct.icon as any}
                    size={16}
                    color={crimeType === ct.value ? colors.primary : colors.mutedForeground}
                  />
                  <Text
                    style={[
                      styles.typeChipText,
                      { color: crimeType === ct.value ? colors.primary : colors.mutedForeground },
                    ]}
                  >
                    {ct.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Risk Level */}
            <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Risk Level</Text>
            <View style={styles.riskRow}>
              {RISK_LEVELS.map((rl) => (
                <TouchableOpacity
                  key={rl.value}
                  style={[
                    styles.riskChip,
                    {
                      backgroundColor: riskLevel === rl.value ? rl.color + "33" : colors.muted,
                      borderColor: riskLevel === rl.value ? rl.color : colors.border,
                      flex: 1,
                    },
                  ]}
                  onPress={() => setRiskLevel(rl.value)}
                >
                  <View style={[styles.riskDot, { backgroundColor: rl.color }]} />
                  <Text style={[styles.riskChipText, { color: riskLevel === rl.value ? rl.color : colors.mutedForeground }]}>
                    {rl.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Description */}
            <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Description</Text>
            <TextInput
              style={[
                styles.textArea,
                { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border },
              ]}
              placeholder="Describe what happened, where, and any other details..."
              placeholderTextColor={colors.mutedForeground}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            {/* Image Upload */}
            <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Evidence (Optional)</Text>
            <TouchableOpacity
              style={[styles.imagePicker, { backgroundColor: colors.muted, borderColor: colors.border }]}
              onPress={pickImage}
            >
              {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.previewImage} />
              ) : (
                <View style={styles.imagePickerContent}>
                  <Ionicons name="camera" size={24} color={colors.mutedForeground} />
                  <Text style={[styles.imagePickerText, { color: colors.mutedForeground }]}>
                    Add photo or video
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Location Display */}
            <View style={[styles.locationRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
              <Ionicons name="location" size={16} color={colors.accent} />
              <Text style={[styles.locationText, { color: colors.mutedForeground }]}>
                {location
                  ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
                  : "Using default location (Howrah Maidan)"}
              </Text>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitBtn, { backgroundColor: colors.primary, opacity: submitting ? 0.7 : 1 }]}
              onPress={submitReport}
              disabled={submitting}
            >
              <Ionicons name="paper-plane" size={18} color="#fff" />
              <Text style={styles.submitBtnText}>{submitting ? "Submitting..." : "Submit Report"}</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Previous Reports */}
        {userReports.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Your Reports ({userReports.length})</Text>
            {userReports.map((report) => (
              <View
                key={report.id}
                style={[styles.reportCard, { backgroundColor: colors.card, borderLeftColor: getRiskColor(report.risk_level) }]}
              >
                <View style={styles.reportRow}>
                  <Text style={[styles.reportType, { color: colors.foreground }]}>
                    {getCrimeTypeLabel(report.crime_type)}
                  </Text>
                  <View style={[styles.badge, { backgroundColor: getRiskColor(report.risk_level) + "22" }]}>
                    <Text style={[styles.badgeText, { color: getRiskColor(report.risk_level) }]}>
                      {report.risk_level.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.reportDesc, { color: colors.mutedForeground }]} numberOfLines={2}>
                  {report.description}
                </Text>
                <Text style={[styles.reportTime, { color: colors.mutedForeground }]}>
                  {formatTimestamp(report.timestamp)}
                </Text>
              </View>
            ))}
          </>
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
  formCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 12, marginBottom: 16 },
  fieldLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  typeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  typeChip: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  typeChipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  riskRow: { flexDirection: "row", gap: 8 },
  riskChip: { flexDirection: "row", alignItems: "center", gap: 6, padding: 10, borderRadius: 10, borderWidth: 1, justifyContent: "center" },
  riskDot: { width: 8, height: 8, borderRadius: 4 },
  riskChipText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  textArea: { borderWidth: 1, borderRadius: 10, padding: 12, minHeight: 100, fontSize: 14, fontFamily: "Inter_400Regular" },
  imagePicker: { borderWidth: 1, borderStyle: "dashed", borderRadius: 10, height: 100, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  imagePickerContent: { alignItems: "center", gap: 8 },
  imagePickerText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  previewImage: { width: "100%", height: "100%", resizeMode: "cover" },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 8, padding: 10, borderRadius: 10, borderWidth: 1 },
  locationText: { fontSize: 11, fontFamily: "Inter_400Regular", flex: 1 },
  submitBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 14, borderRadius: 12 },
  submitBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginBottom: 10, marginTop: 8 },
  reportCard: { padding: 14, borderRadius: 12, borderLeftWidth: 3, marginBottom: 8, gap: 4 },
  reportRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  reportType: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  reportDesc: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 16 },
  reportTime: { fontSize: 11, fontFamily: "Inter_400Regular" },
});
