import { BlurView } from 'expo-blur';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

// ✅ Importa de forma agnóstica (o bundler escolhe .native ou .web)
import Mapa from './Mapa.web';

// --- COMPONENTE DE BOTÃO DE AÇÃO ---
function ActionButton({ label, onPress, disabled, isFetching }: { 
  label: string; 
  onPress: () => void; 
  disabled?: boolean; 
  isFetching?: boolean 
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || isFetching}
      style={[styles.actionButton, (disabled || isFetching) && styles.buttonDisabled]}
    >
      {isFetching ? (
        <ActivityIndicator size="small" color="#000000" />
      ) : (
        <Text style={styles.actionButtonText}>{label}</Text>
      )}
    </TouchableOpacity>
  );
}

// --- TELA PRINCIPAL ---
export default function Localizacao() {
  const [permissionStatus, setPermissionStatus] = useState<Location.PermissionStatus | null>(null);
  const [servicesEnabled, setServicesEnabled] = useState<boolean | null>(null);
  const [isFetching, setIsFetching] = useState(false);
  const [position, setPosition] = useState<Location.LocationObject | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string>('Verificando permissões...');
  const [isLoading, setIsLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    const requestPermissions = async () => {
      try {
        const enabled = await Location.hasServicesEnabledAsync();
        setServicesEnabled(enabled);
        const { status } = await Location.requestForegroundPermissionsAsync();
        setPermissionStatus(status);

        if (status !== Location.PermissionStatus.GRANTED) {
          setFeedbackMsg('Permissão de localização negada.');
        } else if (!enabled) {
          setFeedbackMsg('Por favor, ative o GPS do seu dispositivo.');
        } else {
          setFeedbackMsg('Pronto para buscar a localização.');
        }
      } catch (err) {
        setFeedbackMsg('Erro ao verificar permissões.');
      } finally {
        setIsLoading(false);
      }
    };
    requestPermissions();
  }, []);

  const obterLocalizacao = useCallback(async () => {
    if (permissionStatus !== Location.PermissionStatus.GRANTED || !servicesEnabled) {
      setFeedbackMsg('Verifique as permissões e o status do GPS.');
      return;
    }

    setIsFetching(true);
    setFeedbackMsg('Buscando localização...');
    setPosition(null);

    try {
      const currentPosition = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setPosition(currentPosition);
      setFeedbackMsg('Localização obtida com sucesso!');
    } catch (error) {
      setFeedbackMsg('Não foi possível obter a localização.');
    } finally {
      setIsFetching(false);
    }
  }, [permissionStatus, servicesEnabled]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FCA311" />
        <Text style={styles.feedbackText}>{feedbackMsg}</Text>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.circle, styles.circle1]} />
      <View style={[styles.circle, styles.circle2]} />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.push('/')} style={styles.backButton}>
            <BlurView intensity={80} tint="dark" style={styles.glassEffect}>
              <Text style={styles.backButtonText}>‹</Text>
            </BlurView>
          </TouchableOpacity>
          <Text style={styles.title}>BitBox GPS</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <BlurView intensity={50} tint="dark" style={styles.glassCard}>
            <Text style={styles.sectionTitle}>Status do Sistema</Text>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Permissão</Text>
              <Text style={[styles.value, { color: permissionStatus === Location.PermissionStatus.GRANTED ? '#4CAF50' : '#FCA311' }]}>
                {permissionStatus === Location.PermissionStatus.GRANTED ? 'Concedida' : 'Negada'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Sinal GPS</Text>
              <Text style={[styles.value, { color: servicesEnabled ? '#4CAF50' : '#FCA311' }]}>
                {servicesEnabled ? 'Ativo' : 'Inativo'}
              </Text>
            </View>
          </BlurView>
          
          {/* ✅ O componente Mapa agora funciona multiplataforma */}
          <Mapa
            latitude={position?.coords.latitude}
            longitude={position?.coords.longitude}
          />

          <BlurView intensity={50} tint="dark" style={styles.glassCard}>
            <Text style={styles.sectionTitle}>Coordenadas</Text>
            <Text style={styles.feedbackText}>{feedbackMsg}</Text>
            {position && (
              <View>
                <View style={styles.infoRow}>
                  <Text style={styles.label}>Latitude</Text>
                  <Text style={styles.mono}>{position.coords.latitude.toFixed(6)}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.label}>Longitude</Text>
                  <Text style={styles.mono}>{position.coords.longitude.toFixed(6)}</Text>
                </View>
                {position.coords.altitude != null ? (
                  <View style={styles.infoRow}>
                    <Text style={styles.label}>Altitude</Text>
                    <Text style={styles.mono}>{position.coords.altitude.toFixed(1)} m</Text>
                  </View>
                ) : null}
                <View style={styles.infoRow}>
                  <Text style={styles.label}>Velocidade</Text>
                  <Text style={styles.mono}>{(position.coords.speed ?? 0).toFixed(1)} m/s</Text>
                </View>
                <Text style={styles.timestamp}>
                  Atualizado em: {new Date(position.timestamp).toLocaleString()}
                </Text>
              </View>
            )}
          </BlurView>

          <ActionButton
            label="Obter Localização Atual"
            onPress={obterLocalizacao}
            isFetching={isFetching}
            disabled={!servicesEnabled || permissionStatus !== Location.PermissionStatus.GRANTED}
          />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

// --- FOLHA DE ESTILOS ---
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#14213D', 
    marginTop: 35, 
  },
  safeArea: { 
    flex: 1, },
  loadingContainer: { flex: 1, backgroundColor: '#14213D', justifyContent: 'center', alignItems: 'center' },
  circle: { position: 'absolute', borderRadius: 150 },
  circle1: { width: 300, height: 300, backgroundColor: 'rgba(252, 163, 17, 0.3)', top: -100, left: -100 },
  circle2: { width: 200, height: 200, backgroundColor: 'rgba(255, 255, 255, 0.2)', bottom: -80, right: -80 },
  header: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 10 },
  title: { color: '#FFFFFF', fontSize: 22, fontWeight: 'bold', textAlign: 'center' },
  backButton: { width: 40, height: 40, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.3)' },
  backButtonText: { color: '#FCA311', fontSize: 28, fontWeight: 'bold' },
  glassEffect: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 20, paddingBottom: 40 },
  glassCard: { borderRadius: 20, marginBottom: 20, padding: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.2)' },
  sectionTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '600', marginBottom: 10 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  label: { color: '#E5E5E5', fontSize: 16 },
  value: { fontSize: 16, fontWeight: 'bold' },
  mono: { fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', color: '#FCA311', fontSize: 16, fontWeight: '600' },
  feedbackText: { color: '#E5E5E5', fontSize: 14, textAlign: 'center', minHeight: 20, marginBottom: 10, fontStyle: 'italic' },
  timestamp: { fontSize: 12, color: '#E5E5E5', textAlign: 'right', marginTop: 10, opacity: 0.7 },
  actionButton: { backgroundColor: '#FCA311', paddingVertical: 18, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 8 },
  buttonDisabled: { opacity: 0.5 },
  actionButtonText: { color: '#000000', fontWeight: '700', fontSize: 16 },
});