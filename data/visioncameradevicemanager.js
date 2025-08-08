// VisionCameraDeviceManager.js - Calculs précis pour FOV
export class VisionCameraDeviceManager {
  constructor() {
    // Spécifications typiques des caméras iPhone (approximations basées sur les modèles récents)
    this.iPhoneCameraSpecs = {
      'ultra-wide-angle-camera': {
        physicalFocalLength: 1.54, // ~13mm équivalent FF
        fieldOfView: 120,
        equivalentFocalLength: 13,
        sensorSizeMm: { width: 4.0, height: 3.0 }
      },
      'wide-angle-camera': {
        physicalFocalLength: 4.25, // ~26mm équivalent FF  
        fieldOfView: 78,
        equivalentFocalLength: 26,
        sensorSizeMm: { width: 5.76, height: 4.29 }
      },
      'telephoto-camera': {
        physicalFocalLength: 9.0, // ~77mm équivalent FF
        fieldOfView: 31,
        equivalentFocalLength: 77,
        sensorSizeMm: { width: 5.76, height: 4.29 }
      }
    };
  }

  // Calculer l'angle de vue théorique pour n'importe quelle combinaison
  calculateFieldOfView(focalLengthMm, sensorWidthMm) {
    // Formule standard : FOV = 2 * arctan(sensorWidth / (2 * focalLength))
    const fovRadians = 2 * Math.atan(sensorWidthMm / (2 * focalLengthMm));
    return fovRadians * (180 / Math.PI); // Convertir en degrés
  }

  // Trouver la meilleure caméra et le zoom pour simuler une focale/capteur donné
  findBestCameraForFocalLength(targetFocalLengthMm, targetSensorFormat, availableDevices = null) {
    // Calculer le FOV cible théorique
    const targetFOV = this.calculateFieldOfView(
      targetFocalLengthMm, 
      targetSensorFormat.sensorWidth
    );

    console.log(`🎯 Cible: ${targetFocalLengthMm}mm sur ${targetSensorFormat.label} = ${targetFOV.toFixed(1)}° FOV`);

    let bestMatch = null;
    let smallestFOVDifference = Infinity;

    // Tester chaque caméra iPhone disponible
    Object.entries(this.iPhoneCameraSpecs).forEach(([cameraType, specs]) => {
      // Calculer quel zoom serait nécessaire sur cette caméra
      const requiredZoom = specs.fieldOfView / targetFOV;
      
      // Vérifier si ce zoom est réalisable (généralement 0.5x à 10x sur iPhone)
      const minZoom = 0.5;
      const maxZoom = cameraType === 'telephoto-camera' ? 15.0 : 10.0;
      
      if (requiredZoom >= minZoom && requiredZoom <= maxZoom) {
        const simulatedFOV = specs.fieldOfView / requiredZoom;
        const fovDifference = Math.abs(targetFOV - simulatedFOV);
        
        console.log(`📱 ${cameraType}: zoom ${requiredZoom.toFixed(2)}x = ${simulatedFOV.toFixed(1)}° (diff: ${fovDifference.toFixed(1)}°)`);
        
        if (fovDifference < smallestFOVDifference) {
          smallestFOVDifference = fovDifference;
          bestMatch = {
            deviceType: cameraType,
            zoom: requiredZoom,
            targetFOV: targetFOV,
            actualFOV: simulatedFOV,
            fovDifference: fovDifference,
            cameraSpecs: specs,
            accuracy: fovDifference < 2 ? 'excellent' : fovDifference < 5 ? 'good' : 'acceptable'
          };
        }
      } else {
        console.log(`❌ ${cameraType}: zoom requis ${requiredZoom.toFixed(2)}x hors limites (${minZoom}-${maxZoom})`);
      }
    });

    if (bestMatch) {
      console.log(`✅ Meilleur match: ${bestMatch.deviceType} à ${bestMatch.zoom.toFixed(2)}x zoom`);
      console.log(`   FOV: ${bestMatch.actualFOV.toFixed(1)}° vs cible ${bestMatch.targetFOV.toFixed(1)}° (±${bestMatch.fovDifference.toFixed(1)}°)`);
    } else {
      console.log(`❌ Aucune caméra ne peut simuler ${targetFocalLengthMm}mm sur ${targetSensorFormat.label}`);
      
      // Fallback vers la caméra principale
      bestMatch = {
        deviceType: 'wide-angle-camera',
        zoom: 1.0,
        targetFOV: targetFOV,
        actualFOV: this.iPhoneCameraSpecs['wide-angle-camera'].fieldOfView,
        fovDifference: Math.abs(targetFOV - this.iPhoneCameraSpecs['wide-angle-camera'].fieldOfView),
        cameraSpecs: this.iPhoneCameraSpecs['wide-angle-camera'],
        accuracy: 'fallback'
      };
    }

    return bestMatch;
  }

  // Obtenir les spécifications détaillées
  getRealCameraSpecs(deviceType) {
    const specs = this.iPhoneCameraSpecs[deviceType];
    if (!specs) return null;

    return {
      deviceType: deviceType,
      physicalFocalLength: specs.physicalFocalLength,
      equivalentFocalLength: specs.equivalentFocalLength,
      fieldOfView: specs.fieldOfView,
      sensorSize: specs.sensorSizeMm,
      minZoom: 0.5,
      maxZoom: deviceType === 'telephoto-camera' ? 15.0 : 10.0
    };
  }

  // Calculer le crop factor
  calculateCropFactor(sensorSizeMm) {
    if (!sensorSizeMm) return 1.0;
    
    // Full frame: 36 x 24 mm
    const fullFrameDiagonal = Math.sqrt(36 * 36 + 24 * 24);
    const deviceDiagonal = Math.sqrt(sensorSizeMm.width * sensorSizeMm.width + sensorSizeMm.height * sensorSizeMm.height);
    
    return fullFrameDiagonal / deviceDiagonal;
  }

  // Debug info avec calculs détaillés
  getDetailedDebugInfo(targetFocal, targetSensor) {
    const debugInfo = {
      targetConfiguration: `${targetFocal}mm on ${targetSensor.label}`,
      targetFOV: this.calculateFieldOfView(targetFocal, targetSensor.sensorWidth),
      availableCameras: {},
      calculations: []
    };

    Object.entries(this.iPhoneCameraSpecs).forEach(([cameraType, specs]) => {
      const requiredZoom = specs.fieldOfView / debugInfo.targetFOV;
      const inRange = requiredZoom >= 0.5 && requiredZoom <= (cameraType === 'telephoto-camera' ? 15.0 : 10.0);
      
      debugInfo.availableCameras[cameraType] = {
        baseSpecs: specs,
        requiredZoom: requiredZoom,
        feasible: inRange,
        resultingFOV: inRange ? specs.fieldOfView / requiredZoom : null
      };

      debugInfo.calculations.push({
        camera: cameraType,
        calculation: `${specs.fieldOfView}° ÷ ${debugInfo.targetFOV.toFixed(1)}° = ${requiredZoom.toFixed(2)}x zoom`,
        feasible: inRange
      });
    });

    return debugInfo;
  }

  // Test de toutes les combinaisons populaires
  testAllCombinations() {
    const testFocals = [14, 18, 24, 35, 50, 85, 135, 200];
    const testSensors = [
      { label: 'Full Frame', sensorWidth: 36 },
      { label: 'Super 35', sensorWidth: 24.89 },
      { label: 'APS-C', sensorWidth: 22.5 },
      { label: 'Micro 4/3', sensorWidth: 17.3 }
    ];

    console.log('\n📊 TEST DE TOUTES LES COMBINAISONS\n');
    
    testSensors.forEach(sensor => {
      console.log(`\n--- ${sensor.label} ---`);
      testFocals.forEach(focal => {
        const result = this.findBestCameraForFocalLength(focal, sensor);
        console.log(`${focal}mm: ${result.deviceType} @ ${result.zoom.toFixed(1)}x (±${result.fovDifference.toFixed(1)}°)`);
      });
    });
  }
}

export const visionCameraManager = new VisionCameraDeviceManager();