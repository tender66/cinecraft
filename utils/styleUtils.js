// utils/styleUtils.js
import { Platform } from 'react-native';

export const createShadow = (elevation = 3, shadowColor = '#000', shadowOpacity = 0.1) => {
  // Force l'utilisation de boxShadow sur web pour éviter les warnings
  if (Platform.OS === 'web') {
    const alpha = shadowOpacity;
    const colorRgba = shadowColor === '#000' 
      ? `rgba(0, 0, 0, ${alpha})`
      : `${shadowColor}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`;
    
    return {
      boxShadow: `0px ${elevation}px ${elevation * 2}px ${colorRgba}`,
    };
  } else {
    // Propriétés natives pour iOS/Android
    return {
      shadowColor,
      shadowOffset: { width: 0, height: elevation },
      shadowOpacity,
      shadowRadius: elevation * 2,
      elevation, // Pour Android
    };
  }
};

// Présets avec gestion explicite par plateforme
export const shadows = {
  none: {},
  small: Platform.OS === 'web' 
    ? { boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)' }
    : createShadow(2, '#000', 0.1),
  medium: Platform.OS === 'web'
    ? { boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.15)' }
    : createShadow(4, '#000', 0.15),
  large: Platform.OS === 'web'
    ? { boxShadow: '0px 8px 16px rgba(0, 0, 0, 0.2)' }
    : createShadow(8, '#000', 0.2),
  xl: Platform.OS === 'web'
    ? { boxShadow: '0px 12px 24px rgba(0, 0, 0, 0.25)' }
    : createShadow(12, '#000', 0.25),
  colored: (color, opacity = 0.3, elevation = 4) => createShadow(elevation, color, opacity),
};

// Export des shadows pré-calculés pour éviter les recalculs
export const webShadows = {
  small: { boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)' },
  medium: { boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.15)' },
  large: { boxShadow: '0px 8px 16px rgba(0, 0, 0, 0.2)' },
  xl: { boxShadow: '0px 12px 24px rgba(0, 0, 0, 0.25)' },
};

export const mobileShadows = {
  small: createShadow(2, '#000', 0.1),
  medium: createShadow(4, '#000', 0.15),
  large: createShadow(8, '#000', 0.2),
  xl: createShadow(12, '#000', 0.25),
};