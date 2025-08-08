// app/viewfinder.jsx
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Dimensions, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useRouter } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import { 
  Settings, 
  Maximize, 
  Grid3X3, 
  Camera as CameraIcon, 
  Zap,
  RotateCcw,
  Info
} from 'lucide-react-native';
import { shadows } from '../../utils/styleUtils';
import PageHeader from '../../components/PageHeader';

const focalLengths = [
  { label: '18mm', value: 18 },
  { label: '24mm', value: 24 },
  { label: '35mm', value: 35 },
  { label: '50mm', value: 50 },
  { label: '85mm', value: 85 },
  { label: '135mm', value: 135 }
];

const sensorFormats = [
  { 
    label: 'Full Frame', 
    value: 'fullframe', 
    sensorWidth: 36,
    sensorHeight: 24
  },
  { 
    label: 'Super 35', 
    value: 'super35', 
    sensorWidth: 24.89,
    sensorHeight: 14.00
  },
  { 
    label: 'APS-C', 
    value: 'apsc', 
    sensorWidth: 22.5,
    sensorHeight: 15.0
  },
  { 
    label: 'Micro 4/3', 
    value: 'micro43', 
    sensorWidth: 17.3,
    sensorHeight: 13.0
  }
];

const overlayOptions = [
  { label: 'Aucun', value: 'none' },
  { label: 'Grille', value: 'grid' },
  { label: 'Ratio seul', value: 'ratio' },
  { label: 'Grille + Ratio', value: 'both' }
];

export default function Viewfinder() {
  const router = useRouter();
  
  // Early return for web platform
  if (Platform.OS === 'web') {
    return (
      <ScrollView style={styles.container}>
        <PageHeader
          title="Simulateur de Focales"
          subtitle="Vision Camera Viewfinder"
          backgroundColor="#6366f1"
          rightComponent={
            <TouchableOpacity style={styles.infoButton}>
              <Info size={20} color="white" />
            </TouchableOpacity>
          }
          showCurrentProject={true}
          onProjectPress={() => router.push('/project/camera-settings')}
        />
        
        <View style={styles.webMessageContainer}>
          <CameraIcon size={64} color="#6b7280" />
          <Text style={styles.webMessage}>
            📱 Cette fonctionnalité est disponible uniquement sur mobile
          </Text>
          <Text style={styles.webSubMessage}>
            Veuillez utiliser l'application mobile pour accéder au simulateur de focales
          </Text>
        </View>
      </ScrollView>
    );
  }

  // Dynamic imports for native platforms only
  const { Camera, useCameraDevice, useCameraDevices } = require('react-native-vision-camera');
  const { visionCameraManager } = require('../../data/visioncameradevicemanager');

  const cameraRef = useRef(null);
  const [screenData, setScreenData] = useState(Dimensions.get('window'));
  const [orientation, setOrientation] = useState(null);

  const [hasPermission, setHasPermission] = useState(null);
  const [focal, setFocal] = useState(35);
  const [sensor, setSensor] = useState('super35');
  const [currentZoom, setCurrentZoom] = useState(1);
  const [overlayType, setOverlayType] = useState('both');
  const [showControls, setShowControls] = useState(false);

  // États pour Vision Camera
  const [activeDeviceType, setActiveDeviceType] = useState('wide-angle-camera');
  const [optimalSettings, setOptimalSettings] = useState(null);
  const [realTimeSpecs, setRealTimeSpecs] = useState(null);

  // Utiliser les hooks de Vision Camera
  const devices = useCameraDevices();
  const device = useCameraDevice('back', {
    physicalDevices: [activeDeviceType]
  });

  // Initialisation des permissions
  useEffect(() => {
    const checkPermissions = async () => {
      const cameraPermission = await Camera.getCameraPermissionStatus();
      
      if (cameraPermission === 'not-determined') {
        const newPermission = await Camera.requestCameraPermission();
        setHasPermission(newPermission === 'granted');
      } else {
        setHasPermission(cameraPermission === 'granted');
      }
    };

    checkPermissions();
  }, []);

  // Gestion de l'orientation
  useEffect(() => {
    const getOrientation = async () => {
      const orientation = await ScreenOrientation.getOrientationAsync();
      setOrientation(orientation);
    };
    
    getOrientation();
    
    const subscription = ScreenOrientation.addOrientationChangeListener((event) => {
      setOrientation(event.orientationInfo.orientation);
      setScreenData(Dimensions.get('window'));
    });

    const dimensionsSubscription = Dimensions.addEventListener('change', ({ window }) => {
      setScreenData(window);
    });

    return () => {
      ScreenOrientation.removeOrientationChangeListener(subscription);
      dimensionsSubscription?.remove();
    };
  }, []);

  // Calcul des paramètres optimaux avec les vraies spécifications
  useEffect(() => {
    const selectedSensorFormat = sensorFormats.find(s => s.value === sensor);
    if (!selectedSensorFormat) return;

    console.log(`\n🎬 Calcul pour ${focal}mm sur ${selectedSensorFormat.label}`);

    // Trouver la meilleure configuration avec Vision Camera
    const bestMatch = visionCameraManager.findBestCameraForFocalLength(
      focal,
      selectedSensorFormat,
      devices
    );

    if (bestMatch) {
      console.log(`✅ Configuration trouvée: ${bestMatch.deviceType} @ ${bestMatch.zoom.toFixed(2)}x`);
      
      setOptimalSettings(bestMatch);
      setActiveDeviceType(bestMatch.deviceType);
      setCurrentZoom(bestMatch.zoom);
      
      // Mettre à jour les spécifications en temps réel
      const specs = visionCameraManager.getRealCameraSpecs(bestMatch.deviceType);
      setRealTimeSpecs(specs);
    } else {
      console.log(`❌ Impossible de simuler ${focal}mm sur ${selectedSensorFormat.label}`);
    }
  }, [focal, sensor, devices]);

  const isLandscape = screenData.width > screenData.height || 
    orientation === ScreenOrientation.Orientation.LANDSCAPE_LEFT ||
    orientation === ScreenOrientation.Orientation.LANDSCAPE_RIGHT;

  const getViewfinderDimensions = () => {
    if (isLandscape) {
      return {
        width: screenData.width,
        height: screenData.height,
        aspectRatio: 16/9
      };
    }

    const selectedSensorFormat = sensorFormats.find(s => s.value === sensor);
    const aspectRatio = selectedSensorFormat ? 
      selectedSensorFormat.sensorWidth / selectedSensorFormat.sensorHeight : 16/9;
    
    const baseWidth = screenData.width - 32;
    const baseHeight = baseWidth / aspectRatio;
    
    return {
      width: baseWidth,
      height: baseHeight,
      aspectRatio
    };
  };

  const getFocalEquivalent = () => {
    if (optimalSettings && realTimeSpecs) {
      const realFocal = realTimeSpecs.physicalFocalLength * currentZoom;
      const equivalent = realTimeSpecs.equivalentFocalLength * currentZoom;
      
      return `${focal}mm → ${realFocal.toFixed(1)}mm réel (${equivalent.toFixed(0)}mm FF)`;
    }
    
    return `${focal}mm (simulation)`;
  };

  const getFieldOfView = () => {
    if (optimalSettings?.actualFOV) {
      return optimalSettings.actualFOV.toFixed(1);
    }
    
    // Fallback - calculer le FOV théorique
    const selectedSensorFormat = sensorFormats.find(s => s.value === sensor);
    if (selectedSensorFormat) {
      return visionCameraManager.calculateFieldOfView(focal, selectedSensorFormat.sensorWidth).toFixed(1);
    }
    
    return '0';
  };

  const getCameraInfo = () => {
    if (realTimeSpecs) {
      return `${realTimeSpecs.deviceType} (FOV: ${realTimeSpecs.fieldOfView}°, Zoom: ${currentZoom.toFixed(2)}x)`;
    }
    
    return `${activeDeviceType} (zoom: ${currentZoom.toFixed(2)}x)`;
  };

  const showDebugInfo = () => {
    const selectedSensorFormat = sensorFormats.find(s => s.value === sensor);
    const debugInfo = visionCameraManager.getDetailedDebugInfo(focal, selectedSensorFormat);
    
    let debugText = `Configuration: ${debugInfo.targetConfiguration}\n`;
    debugText += `FOV cible: ${debugInfo.targetFOV.toFixed(1)}°\n\n`;
    
    Object.entries(debugInfo.availableCameras).forEach(([camera, info]) => {
      debugText += `${camera}:\n`;
      debugText += `  Zoom requis: ${info.requiredZoom.toFixed(2)}x\n`;
      debugText += `  Faisable: ${info.feasible ? 'Oui' : 'Non'}\n`;
      if (info.resultingFOV) {
        debugText += `  FOV résultant: ${info.resultingFOV.toFixed(1)}°\n`;
      }
      debugText += '\n';
    });
    
    if (optimalSettings) {
      debugText += `Caméra active: ${activeDeviceType}\n`;
      debugText += `Zoom actuel: ${currentZoom.toFixed(2)}x\n`;
      debugText += `Précision FOV: ±${optimalSettings.fovDifference.toFixed(2)}°`;
    }
    
    Alert.alert('Vision Camera Debug', debugText, [{ text: 'OK' }]);
  };

  // Test des calculs (fonction temporaire)
  const testCalculations = () => {
    console.log('\n🧪 TESTS DE PRÉCISION:');
    visionCameraManager.testAllCombinations();
  };

  // Fonctions de contrôle manuel
  const handleZoomChange = useCallback((newZoom) => {
    // Utiliser les limites des spécifications iPhone
    const minZoom = 0.5;
    const maxZoom = activeDeviceType === 'telephoto-camera' ? 15.0 : 10.0;
    
    if (newZoom >= minZoom && newZoom <= maxZoom) {
      setCurrentZoom(newZoom);
    }
  }, [activeDeviceType]);

  const switchCamera = useCallback((deviceType) => {
    setActiveDeviceType(deviceType);
  }, []);

  if (hasPermission === null) {
    return (
      <ScrollView style={styles.container}>
        <PageHeader
          title="Simulateur de Focales"
          subtitle="Vision Camera Viewfinder"
          backgroundColor="#6366f1"
          showCurrentProject={true}
        />
        <View style={styles.centered}>
          <Text>Demande de permission caméra...</Text>
        </View>
      </ScrollView>
    );
  }

  if (hasPermission === false) {
    return (
      <ScrollView style={styles.container}>
        <PageHeader
          title="Simulateur de Focales"
          subtitle="Vision Camera Viewfinder"
          backgroundColor="#6366f1"
          showCurrentProject={true}
        />
        <View style={styles.centered}>
          <CameraIcon size={64} color="#ef4444" />
          <Text style={styles.errorMessage}>
            Accès à la caméra refusé
          </Text>
          <Text style={styles.errorSubMessage}>
            Merci d'activer l'accès caméra dans les réglages pour utiliser cette fonctionnalité
          </Text>
        </View>
      </ScrollView>
    );
  }

  if (!device) {
    return (
      <ScrollView style={styles.container}>
        <PageHeader
          title="Simulateur de Focales"
          subtitle="Vision Camera Viewfinder"
          backgroundColor="#6366f1"
          showCurrentProject={true}
        />
        <View style={styles.centered}>
          <Text>Chargement de la caméra...</Text>
        </View>
      </ScrollView>
    );
  }

  const dimensions = getViewfinderDimensions();

  // Mode paysage
  if (isLandscape) {
    return (
      <View style={styles.landscapeContainer}>
        <View style={styles.landscapePreviewContainer}>
          <Camera
            style={styles.landscapeCamera}
            device={device}
            isActive={true}
            ref={cameraRef}
            zoom={currentZoom}
          />
          
          {/* Overlay avec informations précises */}
          <View style={styles.landscapeOverlay}>
            <Text style={styles.overlayText}>
              {getFocalEquivalent()}
            </Text>
            <Text style={styles.overlaySubtext}>
              {sensorFormats.find(s => s.value === sensor)?.label}
            </Text>
            <Text style={styles.overlayZoom}>
              FOV: {getFieldOfView()}°
            </Text>
            {optimalSettings && (
              <Text style={styles.overlayAccuracy}>
                ✓ Précision: ±{optimalSettings.fovDifference.toFixed(1)}°
              </Text>
            )}
          </View>

          {/* Contrôles de caméra */}
          <View style={styles.landscapeButtons}>
            <TouchableOpacity 
              style={styles.controlsToggle}
              onPress={() => setShowControls(!showControls)}
            >
              <Settings size={20} color="white" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.debugButton}
              onPress={showDebugInfo}
            >
              <Info size={20} color="white" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.debugButton}
              onPress={testCalculations}
            >
              <Zap size={20} color="white" />
            </TouchableOpacity>

            {/* Boutons de zoom rapide */}
            <TouchableOpacity 
              style={styles.zoomButton}
              onPress={() => handleZoomChange(0.5)}
            >
              <Text style={styles.zoomButtonText}>0.5x</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.zoomButton}
              onPress={() => handleZoomChange(1.0)}
            >
              <Text style={styles.zoomButtonText}>1x</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.zoomButton}
              onPress={() => handleZoomChange(3.0)}
            >
              <Text style={styles.zoomButtonText}>3x</Text>
            </TouchableOpacity>
          </View>

          {/* Grille et overlays */}
          {(overlayType === 'grid' || overlayType === 'both') && (
            <View style={styles.gridOverlay}>
              <View style={[styles.gridLine, styles.gridVertical1]} />
              <View style={[styles.gridLine, styles.gridVertical2]} />
              <View style={[styles.gridLine, styles.gridHorizontal1]} />
              <View style={[styles.gridLine, styles.gridHorizontal2]} />
            </View>
          )}

          {(overlayType === 'ratio' || overlayType === 'both') && (
            <View style={styles.formatIndicator}>
              <Text style={styles.formatText}>16:9</Text>
            </View>
          )}

          {/* Panel de contrôles */}
          {showControls && (
            <View style={styles.landscapeControlsPanel}>
              <View style={styles.landscapeControlRow}>
                <View style={styles.landscapeControlGroup}>
                  <Text style={styles.landscapeLabel}>Focale</Text>
                  <View style={styles.landscapeCustomPicker}>
                    <Picker
                      selectedValue={focal}
                      onValueChange={setFocal}
                      style={styles.landscapePicker}
                    >
                      {focalLengths.map((f) => (
                        <Picker.Item key={f.value} label={f.label} value={f.value} />
                      ))}
                    </Picker>
                  </View>
                </View>

                <View style={styles.landscapeControlGroup}>
                  <Text style={styles.landscapeLabel}>Capteur</Text>
                  <View style={styles.landscapeCustomPicker}>
                    <Picker
                      selectedValue={sensor}
                      onValueChange={setSensor}
                      style={styles.landscapePicker}
                    >
                      {sensorFormats.map((s) => (
                        <Picker.Item key={s.value} label={s.label} value={s.value} />
                      ))}
                    </Picker>
                  </View>
                </View>

                <View style={styles.landscapeControlGroup}>
                  <Text style={styles.landscapeLabel}>Overlay</Text>
                  <View style={styles.landscapeCustomPicker}>
                    <Picker
                      selectedValue={overlayType}
                      onValueChange={setOverlayType}
                      style={styles.landscapePicker}
                    >
                      {overlayOptions.map((option) => (
                        <Picker.Item key={option.value} label={option.label} value={option.value} />
                      ))}
                    </Picker>
                  </View>
                </View>
              </View>
            </View>
          )}
        </View>
      </View>
    );
  }

  // Mode portrait avec PageHeader
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header avec le nouveau composant PageHeader */}
      <PageHeader
        title="Simulateur de Focales"
        subtitle="Vision Camera Viewfinder - Simulation précise"
        backgroundColor="#6366f1"
        rightComponent={
          <View style={styles.headerActions}>
            <TouchableOpacity 
              style={styles.headerButton}
              onPress={showDebugInfo}
            >
              <Info size={20} color="white" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.headerButton}
              onPress={testCalculations}
            >
              <Zap size={20} color="white" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.headerButton}
              onPress={() => setShowControls(!showControls)}
            >
              <Settings size={20} color="white" />
            </TouchableOpacity>
          </View>
        }
        onProjectPress={() => {
          // Naviguer vers les réglages caméra du projet
          router.push('/project/camera-settings');
        }}
      >
        {/* Indicateur de précision dans le header */}
        <View style={styles.accuracyIndicator}>
          <View style={[styles.accuracyDot, { 
            backgroundColor: optimalSettings?.accuracy === 'excellent' ? '#10b981' : 
                           optimalSettings?.accuracy === 'good' ? '#f59e0b' : '#ef4444' 
          }]} />
          <Text style={styles.accuracyText}>
            {optimalSettings ? 
              `Précision ${optimalSettings.accuracy} (±${optimalSettings.fovDifference.toFixed(1)}°)` :
              'Calcul des spécifications...'
            }
          </Text>
        </View>
        
        {/* Stats rapides */}
        <View style={styles.quickStats}>
          <View style={styles.statItem}>
            <CameraIcon size={16} color="white" />
            <Text style={styles.statText}>
              {getFocalEquivalent().split('→')[0].trim()}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Maximize size={16} color="white" />
            <Text style={styles.statText}>
              FOV: {getFieldOfView()}°
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statText}>
              {sensorFormats.find(s => s.value === sensor)?.label}
            </Text>
          </View>
        </View>
      </PageHeader>

      {/* Aperçu caméra */}
      <View style={[styles.previewContainer, { 
        width: dimensions.width, 
        height: dimensions.height 
      }]}>
        <Camera
          style={[styles.camera, {
            width: dimensions.width,
            height: dimensions.height,
          }]}
          device={device}
          isActive={true}
          ref={cameraRef}
          zoom={currentZoom}
        />
        
        {/* Overlay avec informations détaillées */}
        <View style={styles.overlay}>
          <Text style={styles.overlayText}>
            {getFocalEquivalent()}
          </Text>
          <Text style={styles.overlaySubtext}>
            {sensorFormats.find(s => s.value === sensor)?.label}
          </Text>
          <Text style={styles.overlayZoom}>
            FOV: {getFieldOfView()}°
          </Text>
          <Text style={styles.overlayCamera}>
            {getCameraInfo()}
          </Text>
          {optimalSettings && (
            <Text style={styles.overlayAccuracy}>
              Précision: ±{optimalSettings.fovDifference.toFixed(1)}°
            </Text>
          )}
        </View>

        {/* Grille et overlays */}
        {(overlayType === 'grid' || overlayType === 'both') && (
          <View style={styles.gridOverlay}>
            <View style={[styles.gridLine, styles.gridVertical1]} />
            <View style={[styles.gridLine, styles.gridVertical2]} />
            <View style={[styles.gridLine, styles.gridHorizontal1]} />
            <View style={[styles.gridLine, styles.gridHorizontal2]} />
          </View>
        )}

        {(overlayType === 'ratio' || overlayType === 'both') && (
          <View style={styles.formatIndicator}>
            <Text style={styles.formatText}>
              {dimensions.aspectRatio.toFixed(2)}:1
            </Text>
          </View>
        )}
      </View>

      {/* Informations techniques */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Spécifications calculées</Text>
        <Text style={styles.infoText}>
          Angle de vue: {getFieldOfView()}° • Caméra: {activeDeviceType}
        </Text>
        {realTimeSpecs && (
          <Text style={styles.infoText}>
            Focale physique: {realTimeSpecs.physicalFocalLength}mm • 
            Équivalent FF: {realTimeSpecs.equivalentFocalLength}mm
          </Text>
        )}
        {optimalSettings && (
          <Text style={[styles.infoText, { 
            color: optimalSettings.accuracy === 'excellent' ? '#10b981' : 
                   optimalSettings.accuracy === 'good' ? '#f59e0b' : '#ef4444' 
          }]}>
            Précision: ±{optimalSettings.fovDifference.toFixed(1)}° ({optimalSettings.accuracy})
          </Text>
        )}
      </View>

      {/* Contrôles rapides */}
      {showControls && (
        <View style={styles.controls}>
          <View style={styles.controlRow}>
            <View style={styles.controlGroup}>
              <Text style={styles.label}>Focale cible</Text>
              <TouchableOpacity 
                style={styles.customButton}
                onPress={() => {
                  const pickerItems = focalLengths.map((f, index) => ({
                    text: f.label,
                    onPress: () => setFocal(f.value)
                  }));
                  Alert.alert(
                    'Choisir une focale',
                    'Sélectionnez la focale à simuler',
                    pickerItems.concat([{ text: 'Annuler', style: 'cancel' }])
                  );
                }}
              >
                <Text style={styles.buttonText}>
                  {focalLengths.find(f => f.value === focal)?.label || '35mm'}
                </Text>
                <Text style={styles.buttonIcon}>▼</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.controlGroup}>
              <Text style={styles.label}>Format capteur</Text>
              <TouchableOpacity 
                style={styles.customButton}
                onPress={() => {
                  const pickerItems = sensorFormats.map((s, index) => ({
                    text: s.label,
                    onPress: () => setSensor(s.value)
                  }));
                  Alert.alert(
                    'Choisir un format',
                    'Sélectionnez le format de capteur',
                    pickerItems.concat([{ text: 'Annuler', style: 'cancel' }])
                  );
                }}
              >
                <Text style={styles.buttonText}>
                  {sensorFormats.find(s => s.value === sensor)?.label || 'Super 35'}
                </Text>
                <Text style={styles.buttonIcon}>▼</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.controlRow}>
            <View style={styles.controlGroup}>
              <Text style={styles.label}>Overlay</Text>
              <TouchableOpacity 
                style={styles.customButton}
                onPress={() => {
                  const pickerItems = overlayOptions.map((option, index) => ({
                    text: option.label,
                    onPress: () => setOverlayType(option.value)
                  }));
                  Alert.alert(
                    'Choisir un overlay',
                    'Sélectionnez le type d\'overlay',
                    pickerItems.concat([{ text: 'Annuler', style: 'cancel' }])
                  );
                }}
              >
                <Text style={styles.buttonText}>
                  {overlayOptions.find(option => option.value === overlayType)?.label || 'Grille + Ratio'}
                </Text>
                <Text style={styles.buttonIcon}>▼</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.controlGroup} />
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  
  // Styles pour les actions du header
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 20,
  },
  infoButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 20,
  },
  
  // Styles pour les statistiques dans le header
  accuracyIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginTop: 8,
  },
  accuracyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  accuracyText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 12,
    fontWeight: '500',
  },
  quickStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    color: 'white',
    fontSize: 13,
    opacity: 0.9,
    fontWeight: '500',
  },
  
  // Messages d'erreur
  webMessageContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 40,
  },
  webMessage: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  webSubMessage: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 20,
  },
  errorMessage: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ef4444',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  errorSubMessage: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 20,
  },
  
  // Styles mode paysage
  landscapeContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  landscapePreviewContainer: {
    flex: 1,
    position: 'relative',
  },
  landscapeCamera: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  landscapeOverlay: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  landscapeButtons: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    flexDirection: 'column',
    gap: 10,
  },
  controlsToggle: {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  debugButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoomButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    minWidth: 45,
    alignItems: 'center',
  },
  zoomButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  landscapeControlsPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    padding: 20,
  },
  landscapeControlRow: {
    flexDirection: 'row',
    gap: 20,
    justifyContent: 'center',
  },
  landscapeControlGroup: {
    minWidth: 120,
  },
  landscapeLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
    marginBottom: 8,
    textAlign: 'center',
  },
  landscapeCustomPicker: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 8,
    height: 40,
    justifyContent: 'center',
  },
  landscapePicker: {
    height: 40,
    color: '#374151',
  },

  // Styles mode portrait
  previewContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#000',
    position: 'relative',
    ...shadows.medium,
    elevation: 5,
  },
  camera: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  overlayText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
    textAlign: 'center',
  },
  overlaySubtext: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 2,
  },
  overlayZoom: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 2,
  },
  overlayCamera: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 1,
  },
  overlayAccuracy: {
    color: '#10b981',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 1,
    fontWeight: '600',
  },
  formatIndicator: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  formatText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 10,
    fontWeight: '600',
  },
  gridOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  gridLine: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  gridVertical1: {
    width: 1,
    height: '100%',
    left: '33.33%',
  },
  gridVertical2: {
    width: 1,
    height: '100%',
    left: '66.66%',
  },
  gridHorizontal1: {
    height: 1,
    width: '100%',
    top: '33.33%',
  },
  gridHorizontal2: {
    height: 1,
    width: '100%',
    top: '66.66%',
  },
  infoCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 16,
    ...shadows.medium,
    elevation: 2,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  infoText: {
    color: '#6b7280',
    fontSize: 14,
    marginBottom: 4,
  },
  controls: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  controlRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  controlGroup: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  customButton: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    height: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    ...shadows.medium,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  buttonText: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  buttonIcon: {
    fontSize: 12,
    color: '#9ca3af',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 20,
    marginTop: 40,
  },
});