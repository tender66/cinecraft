// deviceSensors.js
import { Platform } from 'react-native';
import * as Device from 'expo-device';

// Base de données des capteurs par modèle
const DEVICE_SENSORS = {
  'Apple_iPhone 15 Pro': {
    ultrawide: { sensorWidth: 5.7, sensorHeight: 4.28, focalLength: 13 },
    wide: { sensorWidth: 9.8, sensorHeight: 7.3, focalLength: 24 },
    telephoto: { sensorWidth: 9.8, sensorHeight: 7.3, focalLength: 77 }
  },
  'Apple_iPhone 15': {
    ultrawide: { sensorWidth: 5.7, sensorHeight: 4.28, focalLength: 13 },
    wide: { sensorWidth: 9.8, sensorHeight: 7.3, focalLength: 24 }
  },
  'Apple_iPhone 14 Pro': {
    ultrawide: { sensorWidth: 5.7, sensorHeight: 4.28, focalLength: 13 },
    wide: { sensorWidth: 9.8, sensorHeight: 7.3, focalLength: 24 },
    telephoto: { sensorWidth: 9.8, sensorHeight: 7.3, focalLength: 77 }
  },
  'Samsung_SM-S921B': {
    ultrawide: { sensorWidth: 6.4, sensorHeight: 4.8, focalLength: 13 },
    wide: { sensorWidth: 7.4, sensorHeight: 5.5, focalLength: 24 },
    telephoto: { sensorWidth: 7.4, sensorHeight: 5.5, focalLength: 70 }
  },
  'Samsung_SM-S918B': {
    ultrawide: { sensorWidth: 6.4, sensorHeight: 4.8, focalLength: 13 },
    wide: { sensorWidth: 8.0, sensorHeight: 6.0, focalLength: 24 },
    telephoto1: { sensorWidth: 6.0, sensorHeight: 4.5, focalLength: 70 },
    telephoto2: { sensorWidth: 6.0, sensorHeight: 4.5, focalLength: 230 }
  },
  'Google_Pixel 8 Pro': {
    ultrawide: { sensorWidth: 6.4, sensorHeight: 4.8, focalLength: 14 },
    wide: { sensorWidth: 8.0, sensorHeight: 6.0, focalLength: 25 },
    telephoto: { sensorWidth: 8.0, sensorHeight: 6.0, focalLength: 125 }
  },
  'default_android': {
    ultrawide: { sensorWidth: 6.0, sensorHeight: 4.5, focalLength: 14 },
    wide: { sensorWidth: 7.0, sensorHeight: 5.25, focalLength: 26 },
    telephoto: { sensorWidth: 7.0, sensorHeight: 5.25, focalLength: 78 }
  },
  'default_ios': {
    ultrawide: { sensorWidth: 5.7, sensorHeight: 4.28, focalLength: 13 },
    wide: { sensorWidth: 9.8, sensorHeight: 7.3, focalLength: 24 },
    telephoto: { sensorWidth: 9.8, sensorHeight: 7.3, focalLength: 77 }
  }
};

export class DeviceCameraManager {
  constructor() {
    this.deviceKey = null;
    this.deviceCameras = null;
    this.initialized = false;
  }

  async initialize() {
    try {
      const brand = Device.brand;
      const model = Device.modelName;

      this.deviceKey = `${brand}_${model}`;

      this.deviceCameras = DEVICE_SENSORS[this.deviceKey];

      if (!this.deviceCameras) {
        const defaultKey = Platform.OS === 'ios' ? 'default_ios' : 'default_android';
        this.deviceCameras = DEVICE_SENSORS[defaultKey];
        console.warn(`Capteur non trouvé pour ${this.deviceKey}, utilisation des valeurs par défaut`);
      }

      this.initialized = true;
      return this.deviceCameras;
    } catch (error) {
      console.error('Erreur lors de l\'initialisation des capteurs:', error);
      this.deviceCameras = DEVICE_SENSORS['default_android'];
      this.initialized = true;
      return this.deviceCameras;
    }
  }

  getAvailableCameras() {
    if (!this.initialized) {
      throw new Error('DeviceCameraManager doit être initialisé avant utilisation');
    }
    return Object.keys(this.deviceCameras);
  }

  getCameraSpecs(cameraType) {
    if (!this.initialized || !this.deviceCameras[cameraType]) {
      return null;
    }
    return this.deviceCameras[cameraType];
  }

  calculateRealFOV(cameraType) {
    const specs = this.getCameraSpecs(cameraType);
    if (!specs) return null;

    return (2 * Math.atan(specs.sensorWidth / (2 * specs.focalLength)) * 180) / Math.PI;
  }

  findOptimalCameraSettings(targetFocalLength, targetSensorWidth) {
    if (!this.initialized) return null;

    const targetFOV = (2 * Math.atan(targetSensorWidth / (2 * targetFocalLength)) * 180) / Math.PI;

    let bestMatch = {
      camera: 'wide',
      zoom: 0,
      fovDifference: Infinity,
      actualFOV: 0
    };

    Object.keys(this.deviceCameras).forEach(cameraType => {
      const specs = this.getCameraSpecs(cameraType);
      if (!specs) return;

      const cameraBaseFOV = this.calculateRealFOV(cameraType);

      let zoom = 0;
      let actualFOV = cameraBaseFOV;

      if (targetFOV < cameraBaseFOV) {
        const zoomRatio = cameraBaseFOV / targetFOV;
        if (zoomRatio <= 10) {
          zoom = Math.min(1, (zoomRatio - 1) / 9);
          actualFOV = cameraBaseFOV / zoomRatio;
        }
      } else if (targetFOV > cameraBaseFOV) {
        actualFOV = cameraBaseFOV;
      }

      const fovDifference = Math.abs(targetFOV - actualFOV);

      if (fovDifference < bestMatch.fovDifference) {
        bestMatch = {
          camera: cameraType,
          zoom,
          fovDifference,
          actualFOV,
          targetFOV,
          specs
        };
      }
    });

    return bestMatch;
  }

  getDebugInfo() {
    return {
      deviceKey: this.deviceKey,
      availableCameras: this.getAvailableCameras(),
      cameraSpecs: this.deviceCameras
    };
  }
}

export const deviceCameraManager = new DeviceCameraManager();
