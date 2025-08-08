// services/permissionsManager.js - Import corrigé pour votre structure
import React, { useState, useEffect, useContext, createContext } from 'react';
import { doc, getDoc, setDoc, updateDoc, onSnapshot } from 'firebase/firestore';

// 🎯 SOLUTION: Import correct selon votre structure
// app/services/permissionsManager.js vers firebase/firestore.js
import { db } from '../../firebase/firestore';

// Alternatives possibles selon le fichier qui exporte 'db':
// import { db } from '../../firebase/firebase';
// import { db } from '../../firebase'; // si index.js existe

import { useAuth } from '../../contexts/AuthContext';

// 🔍 Debug immédiat
console.log('🔍 Import Firebase check:');
console.log('- db exists:', !!db);
console.log('- db type:', typeof db);

const PermissionsContext = createContext();

// Permissions par défaut
const DEFAULT_PERMISSIONS = {
  canView: true,
  canEdit: false,
  canCreate: false,
  canDelete: false,
  canPublish: false,
  canManageUsers: false,
  canViewAllProjects: false,
  canManageProjects: false,
  canAccessReports: false,
  role: 'viewer',
  assignedBy: null,
  assignedAt: null,
  lastUpdated: null
};

export const PermissionsProvider = ({ children }) => {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState(DEFAULT_PERMISSIONS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.uid) {
      setPermissions(DEFAULT_PERMISSIONS);
      setLoading(false);
      return;
    }

    // Vérification sécurisée de db
    if (!db) {
      console.error('❌ Firebase db non configuré');
      setError('Configuration Firebase manquante');
      setLoading(false);
      return;
    }

    console.log('✅ Initialisation permissions pour:', user.uid);

    const unsubscribe = onSnapshot(
      doc(db, 'userPermissions', user.uid),
      (docSnapshot) => {
        try {
          if (docSnapshot.exists()) {
            const data = docSnapshot.data();
            console.log('📊 Permissions chargées:', data);
            setPermissions({ ...DEFAULT_PERMISSIONS, ...data });
          } else {
            console.log('📝 Création permissions par défaut');
            createDefaultPermissions(user.uid);
          }
          setError(null);
        } catch (err) {
          console.error('❌ Erreur permissions:', err);
          setError(err.message);
          setPermissions(DEFAULT_PERMISSIONS);
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        console.error('❌ Erreur listener:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user?.uid]);

  const createDefaultPermissions = async (userId) => {
    try {
      const defaultPerms = {
        ...DEFAULT_PERMISSIONS,
        role: 'editor',
        canEdit: true,
        canCreate: true,
        canPublish: true,
        canViewAllProjects: true,
        assignedAt: new Date(),
        lastUpdated: new Date()
      };
      
      await setDoc(doc(db, 'userPermissions', userId), defaultPerms);
      console.log('✅ Permissions par défaut créées');
      setPermissions(defaultPerms);
    } catch (error) {
      console.error('❌ Erreur création permissions:', error);
      setError(error.message);
    }
  };

  const updateUserPermissions = async (userId, newPermissions) => {
    if (!db) {
      throw new Error('Base de données non configurée');
    }

    try {
      console.log('🔄 Mise à jour permissions...');
      setLoading(true);
      
      const permissionsData = {
        ...newPermissions,
        lastUpdated: new Date(),
        updatedBy: user?.uid || 'system'
      };
      
      await updateDoc(doc(db, 'userPermissions', userId), permissionsData);
      console.log('✅ Permissions sauvegardées');
      
    } catch (error) {
      console.error('❌ Erreur sauvegarde:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const hasPermission = (permission) => {
    return permissions[permission] === true;
  };

  const canPerformAction = (action) => {
    switch (action) {
      case 'createCallSheet':
        return hasPermission('canCreate');
      case 'editCallSheet':
        return hasPermission('canEdit');
      case 'publishCallSheet':
        return hasPermission('canPublish');
      default:
        return false;
    }
  };

  const value = {
    permissions,
    loading,
    error,
    updateUserPermissions,
    hasPermission,
    canPerformAction,
    DEFAULT_PERMISSIONS
  };

  return (
    <PermissionsContext.Provider value={value}>
      {children}
    </PermissionsContext.Provider>
  );
};

export const usePermissions = () => {
  const context = useContext(PermissionsContext);
  if (!context) {
    throw new Error('usePermissions doit être utilisé dans un PermissionsProvider');
  }
  return context;
};

/*
🎯 CHEMIN D'IMPORT SELON VOTRE STRUCTURE:

Votre fichier: app/services/permissionsManager.js
Firebase probablement dans: firebase.js (racine projet)

Structure probable:
projet/
├── firebase.js                    ← Ici
├── app/
│   ├── services/
│   │   └── permissionsManager.js  ← Votre fichier
│   └── ...

Import correct: import { db } from '../../firebase';

ALTERNATIVE: Si firebase.js est dans config/
Import: import { db } from '../../config/firebase';
*/