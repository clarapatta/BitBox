import { router } from 'expo-router';
import { View, Text, Image, StyleSheet, TouchableOpacity, FlatList, SafeAreaView, StatusBar, Animated, Dimensions, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState, useRef, useEffect } from 'react';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Lista de ferramentas
const tools = [
  {
    id: '1',
    title: 'GPS',
    description: 'Location & Navigation',
    icon: 'crosshairs-gps',
    screen: '/localizacao',
    color: '#FCA311', // Cor de destaque
  },
  {
    id: '2',
    title: 'Nível',
    description: 'Motion Sensor',
    icon: 'spirit-level',
    screen: '/nivel',
    color: '#FCA311', // Cor de destaque
  },
  {
    id: '3',
    title: 'Lupa',
    description: 'Photo & Zoom',
    icon: 'camera',
    screen: '/camera',
    color: '#FCA311', // Cor de destaque
  },
    {
    id: '4',
    title: 'Bluetooth',
    description: 'Wireless Technology',
    icon: 'bluetooth',
    screen: '/bluetooth',
    color: '#FCA311', // Cor de destaque
  },
];

export default function HomeScreen() {
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();

    return () => pulseAnimation.stop();
  }, []);

  const handleToolPress = (item: typeof tools[0]) => {
    setSelectedTool(item.id);
    setTimeout(() => {
      router.push(item.screen);
      setSelectedTool(null);
    }, 150);
  };

  const renderToolItem = ({ item }: { item: typeof tools[0] }) => {
    const isSelected = selectedTool === item.id;
    
    return (
      <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
        {/* O TouchableOpacity agora contém o painel de vidro simulado */}
        <TouchableOpacity
          style={[
            styles.toolButton,
            { transform: [{ scale: isSelected ? 0.98 : 1 }] }
          ]}
          onPress={() => handleToolPress(item)}
          activeOpacity={0.8}
        >
          {/* Container do ícone com destaque */}
          <View style={[styles.iconContainer, { borderColor: item.color }]}>
            <MaterialCommunityIcons 
              name={item.icon as any} 
              size={32} 
              color={item.color}
            />
          </View>

          <View style={styles.textContainer}>
            <Text style={styles.toolTitle}>{item.title}</Text>
            <Text style={styles.toolDescription}>{item.description}</Text>
          </View>

          {/* Seta indicadora */}
          <View style={styles.actionIndicator}>
            <MaterialCommunityIcons name="chevron-right" size={28} color="#FCA311" />
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const ListHeaderComponent = () => (
    <Animated.View style={[styles.sectionHeader, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <Text style={styles.sectionTitle}>MÓDULOS DISPONÍVEIS</Text>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#14213D" />
      
      {/* Formas no fundo para realçar o efeito Glassmorfismo */}
      <View style={[styles.circle, styles.circle1]} />
      <View style={[styles.circle, styles.circle2]} />

      <SafeAreaView style={{ flex: 1 }}>
        {/* Header Principal */}
        <Animated.View style={[styles.headerContainer, { opacity: fadeAnim }]}>
          <View style={styles.logoSection}>
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <Image source={require('@/assets/images/logo.png')} style={styles.logo} />
            </Animated.View>
            <View>
              <Text style={styles.appTitle}>BitBox</Text>
              <Text style={styles.appSubtitle}>Digital Toolbox</Text>
            </View>
          </View>
        </Animated.View>

        {/* Lista de Ferramentas */}
        <FlatList
          data={tools}
          renderItem={renderToolItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.toolsList}
          ListHeaderComponent={ListHeaderComponent}
          ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#14213D', // Cor de fundo principal
    marginTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  // Formas de fundo para o efeito de "vidro"
  circle: {
    position: 'absolute',
    borderRadius: 200,
  },
  circle1: {
    width: 400,
    height: 400,
    backgroundColor: 'rgba(252, 163, 17, 0.1)', // #FCA311 com opacidade
    top: -150,
    right: -150,
  },
  circle2: {
    width: 300,
    height: 300,
    backgroundColor: 'rgba(229, 229, 229, 0.05)', // #E5E5E5 com opacidade
    bottom: -100,
    left: -100,
  },
  headerContainer: {
    paddingTop: Platform.OS === 'ios' ? 10 : 20,
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  logoSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: '#FCA311',
    marginRight: 16,
  },
  appTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  appSubtitle: {
    fontSize: 16,
    color: '#E5E5E5',
    opacity: 0.7,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  toolsList: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  sectionHeader: {
    marginBottom: 16,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    letterSpacing: 1,
  },
  // --- Estilo do Card de Ferramenta (Simulação de Glassmorfismo) ---
  toolButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    padding: 16,
    // Fundo semi-transparente para o efeito de vidro
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    // Borda sutil para simular a luz na borda do vidro
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    overflow: 'hidden',
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    borderWidth: 1,
  },
  textContainer: {
    flex: 1,
  },
  toolTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  toolDescription: {
    fontSize: 14,
    color: '#E5E5E5',
    opacity: 0.8,
  },
  actionIndicator: {
    marginLeft: 12,
  },
});