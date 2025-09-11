import React, { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    PermissionsAndroid,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { BleManager, Device } from "react-native-ble-plx";

const manager = new BleManager();

export default function BluetoothScreen() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  // Pede permissões no Android
  async function requestPermissions() {
    if (Platform.OS === "android" && Platform.Version >= 23) {
      await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      ]);
    }
  }

  useEffect(() => {
    requestPermissions();
    return () => {
      manager.stopDeviceScan();
      manager.destroy();
    };
  }, []);

  // Inicia o scan
  const startScan = () => {
    setDevices([]);
    setIsScanning(true);

    manager.startDeviceScan(null, null, (error, device) => {
      if (error) {
        console.log("Erro no scan:", error);
        setIsScanning(false);
        return;
      }

      if (device && device.name) {
        setDevices((prev) => {
          if (!prev.find((d) => d.id === device.id)) {
            return [...prev, device];
          }
          return prev;
        });
      }
    });

    // Para automaticamente após 10s
    setTimeout(() => {
      manager.stopDeviceScan();
      setIsScanning(false);
    }, 10000);
  };

  // Conecta no dispositivo
  const connectToDevice = async (device: Device) => {
    try {
      const connectedDevice = await manager.connectToDevice(device.id);
      await connectedDevice.discoverAllServicesAndCharacteristics();
      Alert.alert("Conectado", `Conectado a: ${device.name}`);
    } catch (error: any) {
      Alert.alert("Erro", "Erro ao conectar: " + error.message);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.actionButton, isScanning && styles.buttonDisabled]}
        onPress={startScan}
        disabled={isScanning}
      >
        <Text style={styles.actionButtonText}>
          {isScanning ? "Escaneando..." : "Iniciar Scan"}
        </Text>
      </TouchableOpacity>

      <FlatList
        data={devices}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.glassCard}
            onPress={() => connectToDevice(item)}
          >
            <Text style={styles.sectionTitle}>{item.name}</Text>
            <Text style={styles.label}>ID: {item.id}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

// --- FOLHA DE ESTILOS ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#14213D",
    marginTop: 35,
  },
  safeArea: { flex: 1 },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#14213D",
    justifyContent: "center",
    alignItems: "center",
  },
  circle: { position: "absolute", borderRadius: 150 },
  circle1: {
    width: 300,
    height: 300,
    backgroundColor: "rgba(252, 163, 17, 0.3)",
    top: -100,
    left: -100,
  },
  circle2: {
    width: 200,
    height: 200,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    bottom: -80,
    right: -80,
  },
  header: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  title: { color: "#FFFFFF", fontSize: 22, fontWeight: "bold", textAlign: "center" },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  backButtonText: { color: "#FCA311", fontSize: 28, fontWeight: "bold" },
  glassEffect: { flex: 1, justifyContent: "center", alignItems: "center" },
  content: { padding: 20, paddingBottom: 40 },
  glassCard: {
    borderRadius: 20,
    marginBottom: 20,
    padding: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  label: { color: "#E5E5E5", fontSize: 16 },
  value: { fontSize: 16, fontWeight: "bold" },
  mono: {
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
    color: "#FCA311",
    fontSize: 16,
    fontWeight: "600",
  },
  feedbackText: {
    color: "#E5E5E5",
    fontSize: 14,
    textAlign: "center",
    minHeight: 20,
    marginBottom: 10,
    fontStyle: "italic",
  },
  timestamp: {
    fontSize: 12,
    color: "#E5E5E5",
    textAlign: "right",
    marginTop: 10,
    opacity: 0.7,
  },
  actionButton: {
    backgroundColor: "#FCA311",
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
    marginHorizontal: 20,
  },
  buttonDisabled: { opacity: 0.5 },
  actionButtonText: { color: "#000000", fontWeight: "700", fontSize: 16 },
});
