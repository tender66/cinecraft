// contexts/ProjectContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext'; // Import de votre AuthContext existant

const ProjectContext = createContext();

export const useProject = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
};

export const ProjectProvider = ({ children }) => {
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth(); // Récupération de l'utilisateur depuis AuthContext

  // Charger le projet sélectionné quand l'utilisateur change
  useEffect(() => {
    if (user) {
      loadSelectedProject();
    } else {
      // Si pas d'utilisateur, effacer le projet
      setSelectedProject(null);
      setLoading(false);
    }
  }, [user]);

  const loadSelectedProject = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      // Utilise l'ID de l'utilisateur pour une clé unique
      const savedProject = await AsyncStorage.getItem(`selectedProject_${user.uid}`);
      if (savedProject) {
        setSelectedProject(JSON.parse(savedProject));
      }
    } catch (error) {
      console.error('Erreur lors du chargement du projet:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectProject = async (project) => {
    if (!user) {
      console.warn('Impossible de sélectionner un projet sans utilisateur connecté');
      return;
    }

    try {
      setSelectedProject(project);
      await AsyncStorage.setItem(
        `selectedProject_${user.uid}`, 
        JSON.stringify(project)
      );
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du projet:', error);
    }
  };

  const clearProject = async () => {
    try {
      setSelectedProject(null);
      if (user) {
        await AsyncStorage.removeItem(`selectedProject_${user.uid}`);
      }
    } catch (error) {
      console.error('Erreur lors de la suppression du projet:', error);
    }
  };

  const value = {
    selectedProject,
    selectProject,
    clearProject,
    loading,
    hasSelectedProject: !!selectedProject
  };

  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  );
};