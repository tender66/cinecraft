// components/PageHeader.jsx
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Film, ChevronRight } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { shadows } from '../utils/styleUtils';
import { useProject } from '../contexts/ProjectContext';

export default function PageHeader({
  title,
  subtitle,
  backgroundColor = '#f97316', // Orange par défaut
  gradientColors = null, // Pour utiliser un dégradé au lieu d'une couleur unie
  textColor = 'white',
  rightComponent = null, // Composant personnalisé à droite (boutons, etc.)
  leftComponent = null, // Composant personnalisé à gauche (optionnel)
  onPress = null, // Si le header entier est cliquable
  style = {}, // Styles personnalisés additionnels
  children = null, // Pour du contenu complètement personnalisé
  showCurrentProject = true, // Afficher le projet actuel automatiquement

  projectNavigationRoute = '/projects', // Route par défaut pour la navigation (chemin Expo Router)
}) {
  const { selectedProject } = useProject();
  const router = useRouter();

  // Fonction pour naviguer vers projects.jsx
  const handleProjectPress = () => {
    router.push(projectNavigationRoute);
  };

  const HeaderContent = ({ style: containerStyle }) => (
    <View style={[styles.container, containerStyle]}>
      <View style={styles.content}>
        {/* Partie gauche : Titre + sous-titre (ou composant personnalisé) */}
        <View style={styles.leftSection}>
          {leftComponent ? (
            leftComponent
          ) : (
            <>
              {title && (
                <Text style={[styles.title, { color: textColor }]}>
                  {title}
                </Text>
              )}
              {subtitle && (
                <Text style={[styles.subtitle, { color: textColor }]}>
                  {subtitle}
                </Text>
              )}
            </>
          )}
        </View>

        {/* Partie droite : Actions/boutons */}
        {rightComponent && (
          <View style={styles.rightSection}>
            {rightComponent}
          </View>
        )}
      </View>

      {/* Projet actuel si activé et qu'un projet est sélectionné */}
      {showCurrentProject && selectedProject && (
        <TouchableOpacity
          style={styles.currentProjectContainer}
          onPress={handleProjectPress}
        >
          <View style={styles.currentProjectContent}>
            <View style={styles.projectIcon}>
              <Film size={16} color={textColor} />
            </View>
            <View style={styles.projectInfo}>
              <Text style={[styles.projectLabel, { color: textColor }]}>
                Projet actuel
              </Text>
              <Text style={[styles.projectName, { color: textColor }]} numberOfLines={1}>
                {selectedProject.name}
              </Text>
            </View>
            <ChevronRight size={16} color={textColor} style={{ opacity: 0.7 }} />
          </View>
        </TouchableOpacity>
      )}

      {/* Contenu personnalisé si fourni */}
      {children && (
        <View style={styles.customContent}>
          {children}
        </View>
      )}
    </View>
  );

  // Si un dégradé est spécifié, utiliser LinearGradient
  if (gradientColors && Array.isArray(gradientColors)) {
    const Component = onPress ? TouchableOpacity : View;
    return (
      <Component
        style={[styles.wrapper, style]}
        onPress={onPress}
        disabled={!onPress}
      >
        <LinearGradient
          colors={gradientColors}
          style={styles.gradient}
        >
          <HeaderContent />
        </LinearGradient>
      </Component>
    );
  }

  // Sinon, utiliser une couleur de fond unie
  const Component = onPress ? TouchableOpacity : View;
  return (
    <Component
      style={[styles.wrapper, style]}
      onPress={onPress}
      disabled={!onPress}
    >
      <HeaderContent style={[styles.solidBackground, { backgroundColor }]} />
    </Component>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    margin: 16,
    borderRadius: 16,
    ...shadows.medium,
    elevation: 5,
  },
  container: {
    padding: 20,
    borderRadius: 16,
  },
  gradient: {
    borderRadius: 16,
  },
  solidBackground: {
    // backgroundColor sera appliqué dynamiquement
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftSection: {
    flex: 1,
    marginRight: 16,
  },
  rightSection: {
    flexShrink: 0,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.9,
  },
  
  // Styles pour le projet actuel
  currentProjectContainer: {
    marginTop: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 12,
  },
  currentProjectContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  projectIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  projectInfo: {
    flex: 1,
  },
  projectLabel: {
    fontSize: 12,
    opacity: 0.8,
    marginBottom: 2,
  },
  projectName: {
    fontSize: 16,
    fontWeight: '600',
  },
  
  customContent: {
    marginTop: 16,
  },
});