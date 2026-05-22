import * as Location from "expo-location";
import { useEffect, useState } from "react";
import { Platform } from "react-native";

export interface LocationCoords {
  latitude: number;
  longitude: number;
}

const DEFAULT_LOCATION: LocationCoords = {
  latitude: 22.5726,
  longitude: 88.3399,
};

export function useLocation() {
  const [location, setLocation] = useState<LocationCoords | null>(null);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;

    (async () => {
      try {
        if (Platform.OS === "web") {
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                setLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
                setPermissionGranted(true);
              },
              () => {
                setLocation(DEFAULT_LOCATION);
                setPermissionGranted(false);
              }
            );
          } else {
            setLocation(DEFAULT_LOCATION);
          }
          setLoading(false);
          return;
        }

        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          setError("Location permission denied");
          setLocation(DEFAULT_LOCATION);
          setLoading(false);
          return;
        }

        setPermissionGranted(true);
        const current = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setLocation({
          latitude: current.coords.latitude,
          longitude: current.coords.longitude,
        });

        subscription = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.Balanced, timeInterval: 5000, distanceInterval: 10 },
          (loc) => {
            setLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
          }
        );
      } catch (err) {
        setError("Failed to get location");
        setLocation(DEFAULT_LOCATION);
      } finally {
        setLoading(false);
      }
    })();

    return () => {
      subscription?.remove();
    };
  }, []);

  return { location, permissionGranted, loading, error };
}
