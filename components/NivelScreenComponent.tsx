import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Accelerometer, AccelerometerMeasurement } from 'expo-sensors';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Platform, StyleSheet, Text, View } from 'react-native';

const { width } = Dimensions.get('window');

const mockAccelerometer = {
  addListener: (callback: (data: AccelerometerMeasurement) => void) => {
    console.warn("Acelerômetro não disponível na web. Usando mock.");
    return { remove: () => {} };
  },
  setUpdateInterval: (interval: number) => {
    console.warn("setUpdateInterval não disponível na web.");
  },
  isAvailableAsync: async () => false,
};

const CurrentAccelerometer = Platform.OS === 'web' ? mockAccelerometer : Accelerometer;

// Cores para cada orientação nivelada
const LEVEL_COLORS = {
  flat: '#34C759', // Verde para deitado (face para cima ou para baixo)
  standing: '#007AFF', // Azul para em pé
  side: '#FF9500', // Laranja para de lado
  otherSide: '#FF2D55', // Vermelho/Rosa para outro lado
  none: 'rgb(255, 255, 0)', // Padrão (amarelo) quando não nivelado em nenhuma orientação específica
};

export default function NivelScreenComponent() {
  const [data, setData] = useState({ x: 0, y: 0, z: 0 });
  const bubbleX = useRef(new Animated.Value(0)).current;
  const bubbleY = useRef(new Animated.Value(0)).current;
  const subscriptionRef = useRef<ReturnType<typeof Accelerometer.addListener> | null>(null);

// Agora armazena a orientação nivelada
  const [levelOrientation, setLevelOrientation] = useState<'flat' | 'standing' | 'side' | 'otherSide' | 'none'>('none');

  // Tolerância individual para os eixos (em G's)
  const GRAVITY_TOLERANCE = 0.1; // Para detectar se um eixo está em +/-1G
  const ZERO_TOLERANCE = 0.1; // Para detectar se um eixo está próximo de 0G

  useEffect(() => {
    const checkAndSubscribe = async () => {
        if (Platform.OS !== 'web' && !(await CurrentAccelerometer.isAvailableAsync())) {
            console.log("Acelerômetro não disponível neste dispositivo.");
            return;
        }
        _subscribe();
    };
    checkAndSubscribe();
    return () => _unsubscribe();
  }, []);

  const _subscribe = () => {
    CurrentAccelerometer.setUpdateInterval(16);
    subscriptionRef.current = CurrentAccelerometer.addListener(accelerometerData => {
      setData(accelerometerData);

      const clamp = (val: number, min: number, max: number) =>
        Math.min(Math.max(val, min), max);

      if (Platform.OS !== 'web' || (accelerometerData.x !== 0 || accelerometerData.y !== 0)) {
          const sensitivityFactor = 100;
          const normalizedX = clamp(accelerometerData.x * sensitivityFactor, -120, 120);
          const normalizedY = clamp(-accelerometerData.y * sensitivityFactor, -120, 120);

          Animated.spring(bubbleX, {
            toValue: normalizedX,
            useNativeDriver: true,
            bounciness: 0,
            speed: 24,
          }).start();

          Animated.spring(bubbleY, {
            toValue: normalizedY,
            useNativeDriver: true,
            bounciness: 0,
            speed: 24,
          }).start();

          // Lógica de detecção de nivelamento em múltiplas orientações
          const { x, y, z } = accelerometerData;
          let currentOrientation: typeof levelOrientation = 'none';

          // Dispositivo deitado (face para cima ou para baixo)
          if (Math.abs(z) > (1 - GRAVITY_TOLERANCE) && Math.abs(x) < ZERO_TOLERANCE && Math.abs(y) < ZERO_TOLERANCE) {
            currentOrientation = 'flat';
          }
          // Dispositivo em pé (com a tela para cima ou para baixo, e a borda inferior para baixo)
          else if (Math.abs(y) > (1 - GRAVITY_TOLERANCE) && Math.abs(x) < ZERO_TOLERANCE && Math.abs(z) < ZERO_TOLERANCE) {
            currentOrientation = 'standing';
          }
          // Dispositivo de lado (borda esquerda para baixo)
          else if (Math.abs(x) > (1 - GRAVITY_TOLERANCE) && Math.abs(y) < ZERO_TOLERANCE && Math.abs(z) < ZERO_TOLERANCE) {
            currentOrientation = 'side'; // Ou 'otherSide' dependendo da rotação
          }

          setLevelOrientation(currentOrientation);
      }
    });
  };

  const _unsubscribe = () => {
    subscriptionRef.current && subscriptionRef.current.remove();
    subscriptionRef.current = null;
  };

  const absX = Math.abs(data.x);
  const absY = Math.abs(data.y);
  const totalDeviation = Math.sqrt(absX * absX + absY * absY);
  const maxDeviation = 0.5;
  const colorInterpolation = Math.min(totalDeviation / maxDeviation, 1);

  // Cor da bolha baseada na orientação nivelada
  const bubbleColor = levelOrientation !== 'none' ? LEVEL_COLORS[levelOrientation] : `rgb(${255 * colorInterpolation}, ${255 * (1 - colorInterpolation)}, 0)`;

  // Animação para a mensagem "Nivelado!"
  const levelMessageOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (levelOrientation !== 'none') {
      Animated.timing(levelMessageOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(levelMessageOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [levelOrientation]);

  // Texto da mensagem de nivelamento
  const getLevelMessage = () => {
    switch (levelOrientation) {
      case 'flat': return "NIVELADO";
      case 'standing': return "NIVELADO";
      case 'side': return "NIVELADO";
      default: return "";
    }
  };

// Ícone para a mensagem de nivelamento
  const getLevelIcon = () => {
    switch (levelOrientation) {
      case 'flat': return "checkbox-marked-circle-outline";
      case 'standing': return "check-circle-outline";
      case 'side': return "check-circle-outline";
      default: return "";
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={[styles.backgroundCircle, styles.backgroundCircle1]} />
      <View style={[styles.backgroundCircle, styles.backgroundCircle2]} />

      <View style={styles.topContainer}>
        <MaterialCommunityIcons
          name="arrow-left"
          size={28}
          color="#FCA311"
          onPress={() => router.back()}
          style={styles.backButton}
        />
        <Text style={styles.title}>Nível Digital</Text>
        <Text style={styles.subtitle}>Incline seu dispositivo para nivelar</Text>
      </View>

      {Platform.OS === 'web' && (
          <Text style={styles.warningText}>Sensor de acelerômetro não disponível no navegador.</Text>
      )}

      <View style={styles.levelContainer}>
        <View style={styles.levelBorder}>
          <View style={styles.centerTarget} />
          <View style={styles.centerDot} />
          <Animated.View
            style={[
              styles.bubble,
              { transform: [{ translateX: bubbleX }, { translateY: bubbleY }] },
              { backgroundColor: bubbleColor } // Usando a nova cor da bolha
            ]}
          />
        </View>
      </View>

      {levelOrientation !== 'none' && ( // Exibe a mensagem se alguma orientação for detectada
        <Animated.View style={[styles.levelMessageContainer, { opacity: levelMessageOpacity, backgroundColor: LEVEL_COLORS[levelOrientation] }]}>
          <MaterialCommunityIcons name={getLevelIcon()} size={26} color="#FFFFFF" style={{ marginRight: 8 }} />
          <Text style={styles.levelMessageText}>{getLevelMessage()}</Text>
        </Animated.View>
      )}

      <View style={styles.dataContainer}>
        <Text style={styles.dataText}>X: {data.x.toFixed(2)}</Text>
        <Text style={styles.dataText}>Y: {data.y.toFixed(2)}</Text>
        <Text style={styles.dataText}>Z: {data.z.toFixed(2)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#14213D',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 40,
  },
  backgroundCircle: {
    position: 'absolute',
    borderRadius: 200,
  },
  backgroundCircle1: {
    width: 380, height: 380,
    backgroundColor: 'rgba(252, 163, 17, 0.08)',
    top: -120, right: -120,
  },
  backgroundCircle2: {
    width: 280, height: 280,
    backgroundColor: 'rgba(229, 229, 229, 0.04)',
    bottom: -80, left: -80,
  },
  topContainer: {
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 20,
    marginTop: Platform.OS === 'ios' ? 20 : 0,
  },
  backButton: {
    position: 'absolute',
    left: 20,
    top: 0,
    padding: 10,
    zIndex: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next Condensed' : 'sans-serif-condensed',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#E5E5E5',
    opacity: 0.7,
    marginBottom: 30,
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'sans-serif',
  },
  levelContainer: {
    width: width * 0.85,
    height: width * 0.85,
    borderRadius: (width * 0.85) / 2,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 12,
    marginTop: 20,
    marginBottom: 20,
  },
  levelBorder: {
    width: '95%',
    height: '95%',
    borderRadius: (width * 0.85 * 0.95) / 2,
    borderWidth: 2,
    borderColor: 'rgba(252,163,17,0.7)',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerTarget: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    position: 'absolute',
  },
  centerDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FCA311',
    position: 'absolute',
    shadowColor: '#FCA311',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 5,
  },
  bubble: {
    width: 55,
    height: 55,
    borderRadius: 27.5,
    backgroundColor: 'rgb(0,255,0)',
    position: 'absolute',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  dataContainer: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 15,
    paddingVertical: 12,
    paddingHorizontal: 25,
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '80%',
    marginTop: 'auto',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  dataText: {
    color: '#E5E5E5',
    fontSize: 16,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontWeight: '600',
  },
  warningText: {
    color: '#FCA311',
    fontSize: 14,
    marginTop: 20,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'sans-serif',
  },
  levelMessageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 30,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 10,
    position: 'absolute',
    bottom: 120,
  },
  levelMessageText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next Condensed' : 'sans-serif-condensed',
    letterSpacing: 1,
  },
});