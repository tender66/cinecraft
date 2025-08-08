// hooks/useCallSheet.js
import { useState, useEffect } from 'react';
import { collection, doc, getDoc, setDoc, updateDoc, deleteDoc, onSnapshot, query, where, orderBy } from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { useProject } from '../contexts/ProjectContext';
import { useAuth } from '../contexts/AuthContext';

export const useCallSheet = () => {
  const { currentProject } = useProject();
  const { user } = useAuth();
  const [callSheets, setCallSheets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Structure par défaut d'une call sheet
  const getDefaultCallSheet = (date) => ({
    id: date,
    status: 'draft',
    createdBy: user?.uid,
    createdAt: new Date(),
    publishedAt: null,
    lastModified: new Date(),
    
    // Informations de base
    basicInfo: {
      projectTitle: currentProject?.name || '',
      shootingDay: 1,
      totalDays: currentProject?.totalShootingDays || 1,
      date: date,
      crewCall: '07:00',
      scriptVersion: 'v1.0',
      callTime: '07:00',
      wrapTime: '18:00'
    },

    // Météo (sera remplie automatiquement)
    weather: {
      temp: null,
      condition: '',
      rainChance: 0,
      sunrise: '',
      sunset: '',
      windSpeed: 0,
      humidity: 0
    },

    // Équipe production
    productionTeam: {
      producer: { name: '', phone: '' },
      director: { name: '', phone: '' },
      firstAD: { name: '', phone: '' },
      dp: { name: '', phone: '' },
      soundMixer: { name: '', phone: '' },
      script: { name: '', phone: '' },
      setMedic: { name: '', phone: '' }
    },

    // Lieux
    locations: {
      productionOffice: {
        name: '',
        address: '',
        phone: ''
      },
      nearestHospital: {
        name: '',
        address: '',
        phone: ''
      },
      crewParking: {
        name: '',
        address: '',
        instructions: ''
      },
      basecamp: {
        name: '',
        address: '',
        instructions: ''
      }
    },

    // Planning du jour
    schedule: [],

    // Distribution
    cast: [],

    // Équipe technique
    crew: [],

    // Figurants
    background: [],

    // Notes générales
    notes: {
      general: '',
      attention: '',
      departmentNotes: {
        camera: '',
        sound: '',
        wardrobe: '',
        transportation: ''
      }
    },

    // Planning avancé (jour suivant)
    nextDay: {
      date: '',
      scenes: [],
      location: ''
    }
  });

  // Récupérer toutes les call sheets du projet
  const fetchCallSheets = () => {
    if (!currentProject?.id) return;
    
    setLoading(true);
    const callSheetsRef = collection(db, `projects/${currentProject.id}/callsheets`);
    const q = query(callSheetsRef, orderBy('basicInfo.date', 'desc'));
    
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const sheets = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setCallSheets(sheets);
        setLoading(false);
      },
      (err) => {
        setError('Erreur lors du chargement des call sheets');
        setLoading(false);
        console.error(err);
      }
    );

    return unsubscribe;
  };

  // Créer une nouvelle call sheet
  const createCallSheet = async (date) => {
    if (!currentProject?.id || !user?.uid) {
      throw new Error('Projet ou utilisateur manquant');
    }

    try {
      setLoading(true);
      const newCallSheet = getDefaultCallSheet(date);
      const docRef = doc(db, `projects/${currentProject.id}/callsheets`, date);
      
      await setDoc(docRef, newCallSheet);
      return newCallSheet;
    } catch (err) {
      setError('Erreur lors de la création de la call sheet');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Récupérer une call sheet spécifique
  const getCallSheet = async (date) => {
    if (!currentProject?.id) return null;
    
    try {
      const docRef = doc(db, `projects/${currentProject.id}/callsheets`, date);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      }
      return null;
    } catch (err) {
      setError('Erreur lors de la récupération de la call sheet');
      throw err;
    }
  };

  // Mettre à jour une call sheet
  const updateCallSheet = async (date, updates) => {
    if (!currentProject?.id) return;
    
    try {
      setLoading(true);
      const docRef = doc(db, `projects/${currentProject.id}/callsheets`, date);
      
      const updateData = {
        ...updates,
        lastModified: new Date()
      };
      
      await updateDoc(docRef, updateData);
    } catch (err) {
      setError('Erreur lors de la mise à jour');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Publier une call sheet (passer de draft à published)
  const publishCallSheet = async (date) => {
    try {
      await updateCallSheet(date, {
        status: 'published',
        publishedAt: new Date()
      });
    } catch (err) {
      setError('Erreur lors de la publication');
      throw err;
    }
  };

  // Dupliquer une call sheet pour un autre jour
  const duplicateCallSheet = async (sourceDate, targetDate) => {
    try {
      const sourceSheet = await getCallSheet(sourceDate);
      if (!sourceSheet) throw new Error('Call sheet source introuvable');
      
      const duplicatedSheet = {
        ...sourceSheet,
        id: targetDate,
        status: 'draft',
        createdAt: new Date(),
        publishedAt: null,
        lastModified: new Date(),
        basicInfo: {
          ...sourceSheet.basicInfo,
          date: targetDate,
          shootingDay: sourceSheet.basicInfo.shootingDay + 1
        },
        weather: getDefaultCallSheet(targetDate).weather // Reset weather
      };
      
      const docRef = doc(db, `projects/${currentProject.id}/callsheets`, targetDate);
      await setDoc(docRef, duplicatedSheet);
      
      return duplicatedSheet;
    } catch (err) {
      setError('Erreur lors de la duplication');
      throw err;
    }
  };

  // Supprimer une call sheet
  const deleteCallSheet = async (date) => {
    if (!currentProject?.id) return;
    
    try {
      const docRef = doc(db, `projects/${currentProject.id}/callsheets`, date);
      await deleteDoc(docRef);
    } catch (err) {
      setError('Erreur lors de la suppression');
      throw err;
    }
  };

  // Obtenir les permissions de l'utilisateur
  const getUserPermissions = () => {
    // À implémenter selon votre système de rôles
    // Pour l'instant, on suppose que les assistant-réalisateurs ont read-write
    return user?.role === 'assistant-director' ? 'read-write' : 'read-only';
  };

  // Vérifier si l'utilisateur peut éditer
  const canEdit = () => {
    return getUserPermissions() === 'read-write';
  };

  useEffect(() => {
    const unsubscribe = fetchCallSheets();
    return () => unsubscribe?.();
  }, [currentProject?.id]);

  return {
    callSheets,
    loading,
    error,
    createCallSheet,
    getCallSheet,
    updateCallSheet,
    publishCallSheet,
    duplicateCallSheet,
    deleteCallSheet,
    canEdit,
    getUserPermissions
  };
};