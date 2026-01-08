import React, { useState, useRef, useEffect } from "react";
import { View, StyleSheet, Pressable, ActivityIndicator, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import MapView, { Marker, Region } from "react-native-maps";
import * as Location from "expo-location";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { HabitLocation } from "@/contexts/HabitContext";

interface MapPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelectLocation: (location: HabitLocation) => void;
  initialLocation?: HabitLocation;
}

const DEFAULT_REGION: Region = {
  latitude: 37.78825,
  longitude: -122.4324,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
};

export function MapPicker({ visible, onClose, onSelectLocation, initialLocation }: MapPickerProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const mapRef = useRef<MapView>(null);
  const [selectedLocation, setSelectedLocation] = useState<{ latitude: number; longitude: number } | null>(
    initialLocation?.latitude && initialLocation?.longitude
      ? { latitude: initialLocation.latitude, longitude: initialLocation.longitude }
      : null
  );
  const [address, setAddress] = useState(initialLocation?.address || "");
  const [isLoading, setIsLoading] = useState(false);
  const [region, setRegion] = useState<Region>(DEFAULT_REGION);

  useEffect(() => {
    if (visible && !selectedLocation) {
      getCurrentLocation();
    }
  }, [visible]);

  const getCurrentLocation = async () => {
    setIsLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Location permission is needed to use this feature.");
        setIsLoading(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const newRegion: Region = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };

      setRegion(newRegion);
      setSelectedLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      
      mapRef.current?.animateToRegion(newRegion, 500);
      await reverseGeocode(location.coords.latitude, location.coords.longitude);
    } catch (error) {
      console.error("Error getting location:", error);
      Alert.alert("Error", "Could not get your current location.");
    } finally {
      setIsLoading(false);
    }
  };

  const reverseGeocode = async (latitude: number, longitude: number) => {
    try {
      const results = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (results.length > 0) {
        const place = results[0];
        const parts = [
          place.name,
          place.street,
          place.city,
          place.region,
        ].filter(Boolean);
        setAddress(parts.join(", ") || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
      } else {
        setAddress(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
      }
    } catch (error) {
      console.error("Reverse geocode error:", error);
      setAddress(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
    }
  };

  const handleMapPress = async (event: any) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setSelectedLocation({ latitude, longitude });
    setIsLoading(true);
    await reverseGeocode(latitude, longitude);
    setIsLoading(false);
  };

  const handleMarkerDragEnd = async (event: any) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setSelectedLocation({ latitude, longitude });
    setIsLoading(true);
    await reverseGeocode(latitude, longitude);
    setIsLoading(false);
  };

  const handleConfirm = () => {
    if (selectedLocation) {
      onSelectLocation({
        address,
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
      });
    }
    onClose();
  };

  if (!visible) return null;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={region}
        onPress={handleMapPress}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {selectedLocation ? (
          <Marker
            coordinate={selectedLocation}
            draggable
            onDragEnd={handleMarkerDragEnd}
          />
        ) : null}
      </MapView>

      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <Pressable
          style={[styles.headerButton, { backgroundColor: theme.backgroundDefault }]}
          onPress={onClose}
        >
          <Feather name="x" size={24} color={theme.text} />
        </Pressable>
        <Pressable
          style={[styles.headerButton, { backgroundColor: theme.backgroundDefault }]}
          onPress={getCurrentLocation}
        >
          <Feather name="navigation" size={24} color={theme.primary} />
        </Pressable>
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.md }]}>
        <View style={[styles.addressCard, { backgroundColor: theme.backgroundDefault }]}>
          <View style={styles.addressRow}>
            <Feather name="map-pin" size={20} color={theme.primary} />
            <View style={styles.addressTextContainer}>
              {isLoading ? (
                <ActivityIndicator size="small" color={theme.primary} />
              ) : (
                <ThemedText style={[styles.addressText, { color: theme.text }]} numberOfLines={2}>
                  {address || "Tap on the map to select a location"}
                </ThemedText>
              )}
            </View>
          </View>
          <Pressable
            style={[
              styles.confirmButton,
              { backgroundColor: selectedLocation ? theme.primary : theme.backgroundSecondary },
            ]}
            onPress={handleConfirm}
            disabled={!selectedLocation}
          >
            <ThemedText
              style={[
                styles.confirmButtonText,
                { color: selectedLocation ? "#FFFFFF" : theme.textMuted },
              ]}
            >
              Confirm Location
            </ThemedText>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000",
  },
  map: {
    flex: 1,
  },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.md,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.md,
  },
  addressCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  addressTextContainer: {
    flex: 1,
    marginLeft: Spacing.sm,
    minHeight: 40,
    justifyContent: "center",
  },
  addressText: {
    fontSize: 15,
  },
  confirmButton: {
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
