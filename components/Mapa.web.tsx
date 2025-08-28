import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

interface MapaProps {
  latitude?: number | null;
  longitude?: number | null;
}

// ✅ Importa o arquivo HTML para ser usado no WebView
// Você pode precisar ajustar o caminho dependendo de onde salvou o map.html
const mapHtml = require('./map.html'); 

export default function Mapa({ latitude, longitude }: MapaProps) {
  const webViewRef = useRef<WebView>(null);

  useEffect(() => {
    // Quando a latitude e longitude mudarem, injeta JavaScript no WebView
    if (latitude != null && longitude != null && webViewRef.current) {
      const script = `updatePosition(${latitude}, ${longitude}); true;`;
      webViewRef.current.injectJavaScript(script);
    }
  }, [latitude, longitude]);

  const onWebViewMessage = (event: any) => {
    // Se você precisar que o WebView envie dados de volta para o React Native,
    // pode processar aqui. Por exemplo, se o mapa enviasse as coordenadas de um clique.
    // console.log("Mensagem do WebView:", event.nativeEvent.data);
  };

  return (
    <View style={styles.mapContainer}>
      <WebView
        ref={webViewRef}
        originWhitelist={['*']}
        source={mapHtml} // Carrega o HTML local
        style={styles.webview}
        onMessage={onWebViewMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowFileAccess={true}
        allowUniversalAccessFromFileURLs={true}
        injectedJavaScriptBeforeContentLoaded={`
          // Inicializa o mapa com as coordenadas iniciais, se disponíveis
          window.onload = function() {
              initMap(${latitude || 0}, ${longitude || 0});
          };
          true;
        `}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  mapContainer: {
    height: 300, // Ajuste a altura conforme necessário
    borderRadius: 20,
    overflow: 'hidden',
    marginTop: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  webview: {
    flex: 1,
  },
});