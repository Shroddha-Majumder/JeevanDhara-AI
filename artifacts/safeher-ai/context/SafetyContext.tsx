import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Incident, SEED_INCIDENTS, generateDataset } from "@/utils/dataset";

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relation: string;
}

export interface UserReport {
  id: string;
  latitude: number;
  longitude: number;
  risk_level: "high" | "medium" | "low";
  crime_type: "harassment" | "unsafe_area" | "violence" | "suspicious" | "other";
  description: string;
  timestamp: string;
}

interface SafetyContextType {
  incidents: Incident[];
  emergencyContacts: EmergencyContact[];
  userReports: UserReport[];
  sosActive: boolean;
  safetyScore: number;
  addEmergencyContact: (contact: Omit<EmergencyContact, "id">) => void;
  removeEmergencyContact: (id: string) => void;
  addUserReport: (report: Omit<UserReport, "id" | "timestamp">) => void;
  activateSOS: () => void;
  deactivateSOS: () => void;
}

const SafetyContext = createContext<SafetyContextType | null>(null);

const CONTACTS_KEY = "safeher_contacts";
const REPORTS_KEY = "safeher_reports";

export function SafetyProvider({ children }: { children: React.ReactNode }) {
  const [incidents] = useState<Incident[]>(() => generateDataset(200));
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([]);
  const [userReports, setUserReports] = useState<UserReport[]>([]);
  const [sosActive, setSosActive] = useState(false);
  const [safetyScore, setSafetyScore] = useState(72);

  useEffect(() => {
    AsyncStorage.getItem(CONTACTS_KEY).then((val) => {
      if (val) setEmergencyContacts(JSON.parse(val));
    });
    AsyncStorage.getItem(REPORTS_KEY).then((val) => {
      if (val) setUserReports(JSON.parse(val));
    });
  }, []);

  useEffect(() => {
    const recent = incidents.filter((i) => {
      const diff = Date.now() - new Date(i.timestamp).getTime();
      return diff < 7 * 24 * 60 * 60 * 1000;
    });
    const avgRisk = recent.length
      ? recent.reduce((s, i) => s + i.risk_score, 0) / recent.length
      : 0.3;
    setSafetyScore(Math.max(10, Math.min(100, Math.round((1 - avgRisk) * 100))));
  }, [incidents]);

  const addEmergencyContact = useCallback(
    (contact: Omit<EmergencyContact, "id">) => {
      const id = Date.now().toString() + Math.random().toString(36).substr(2, 5);
      const newContact = { ...contact, id };
      setEmergencyContacts((prev) => {
        const updated = [...prev, newContact];
        AsyncStorage.setItem(CONTACTS_KEY, JSON.stringify(updated));
        return updated;
      });
    },
    []
  );

  const removeEmergencyContact = useCallback((id: string) => {
    setEmergencyContacts((prev) => {
      const updated = prev.filter((c) => c.id !== id);
      AsyncStorage.setItem(CONTACTS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addUserReport = useCallback(
    (report: Omit<UserReport, "id" | "timestamp">) => {
      const id = Date.now().toString() + Math.random().toString(36).substr(2, 5);
      const newReport: UserReport = {
        ...report,
        id,
        timestamp: new Date().toISOString(),
      };
      setUserReports((prev) => {
        const updated = [newReport, ...prev];
        AsyncStorage.setItem(REPORTS_KEY, JSON.stringify(updated));
        return updated;
      });
    },
    []
  );

  const activateSOS = useCallback(() => setSosActive(true), []);
  const deactivateSOS = useCallback(() => setSosActive(false), []);

  return (
    <SafetyContext.Provider
      value={{
        incidents,
        emergencyContacts,
        userReports,
        sosActive,
        safetyScore,
        addEmergencyContact,
        removeEmergencyContact,
        addUserReport,
        activateSOS,
        deactivateSOS,
      }}
    >
      {children}
    </SafetyContext.Provider>
  );
}

export function useSafety() {
  const ctx = useContext(SafetyContext);
  if (!ctx) throw new Error("useSafety must be inside SafetyProvider");
  return ctx;
}
