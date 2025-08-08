// app/(protected)/projects.jsx
import React, { useState, useEffect } from 'react';
import { 
  ScrollView, 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Dimensions, 
  RefreshControl,
  ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Calendar, 
  Users, 
  FileText, 
  Play,
  CheckCircle,
  Clock,
  Folder
} from 'lucide-react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useProject } from '../../contexts/ProjectContext';
import { shadows } from '../../utils/styleUtils';
import CustomModal from '../../components/CustomModal';
import PageHeader from '../../components/PageHeader';

const { width } = Dimensions.get('window');
const isTablet = width >= 768;

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  
  // États pour les modals
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [modalMessage, setModalMessage] = useState('');
  const [modalTitle, setModalTitle] = useState('');
  
  const { user } = useAuth();
  const { selectedProject, selectProject } = useProject();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      fetchProjects();
    }
  }, [user]);

  const fetchProjects = async () => {
    try {
      console.log('🔍 Fetching projects for user:', user.uid);
      
      // Récupérer les projets via REST API
      const response = await fetch(
        `https://firestore.googleapis.com/v1/projects/camkit-dzp090/databases/(default)/documents/projects`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${await user.getIdToken()}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log('📄 Projects response:', data);
        
        const projectsList = [];
        
        if (data.documents) {
          data.documents.forEach(doc => {
            const fields = doc.fields || {};
            
            // Filtrer par userId
            if (fields.userId?.stringValue === user.uid) {
              const project = {
                id: doc.name.split('/').pop(), // Extraire l'ID du nom du document
                name: fields.name?.stringValue || '',
                description: fields.description?.stringValue || '',
                productionType: fields.productionType?.stringValue || '',
                role: fields.role?.stringValue || '',
                producteur: fields.producteur?.stringValue || '',
                status: fields.status?.stringValue || 'En préparation',
                budget: fields.budget?.doubleValue || null,
                location: fields.location?.stringValue || '',
                team: fields.team?.arrayValue?.values?.map(v => v.stringValue) || [],
                startDate: fields.startDate?.timestampValue ? new Date(fields.startDate.timestampValue) : null,
                endDate: fields.endDate?.timestampValue ? new Date(fields.endDate.timestampValue) : null,
                createdAt: fields.createdAt?.timestampValue ? new Date(fields.createdAt.timestampValue) : null,
                updatedAt: fields.updatedAt?.timestampValue ? new Date(fields.updatedAt.timestampValue) : null,
                userId: fields.userId?.stringValue || ''
              };
              
              projectsList.push(project);
            }
          });
        }
        
        // Trier par date de mise à jour (plus récent en premier)
        projectsList.sort((a, b) => {
          const dateA = a.updatedAt || a.createdAt || new Date(0);
          const dateB = b.updatedAt || b.createdAt || new Date(0);
          return dateB.getTime() - dateA.getTime();
        });
        
        console.log('✅ Projects loaded:', projectsList.length);
        console.log('📋 All projects:', projectsList.map(p => ({ id: p.id, name: p.name })));
        setProjects(projectsList);
      } else {
        console.error('❌ Failed to fetch projects');
        setModalTitle('Erreur de chargement');
        setModalMessage('Impossible de charger les projets. Veuillez réessayer.');
        setShowErrorModal(true);
      }
    } catch (error) {
      console.error('❌ Error fetching projects:', error);
      setModalTitle('Erreur de connexion');
      setModalMessage('Impossible de charger les projets. Vérifiez votre connexion internet.');
      setShowErrorModal(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchProjects();
  };

  const handleSelectProject = (project) => {
    selectProject(project);
    setModalTitle('Projet sélectionné');
    setModalMessage(`Vous travaillez maintenant sur "${project.name}"`);
    setShowInfoModal(true);
  };

  const handleDeleteProject = (project) => {
    console.log('🔥 Delete button pressed for project:', project?.name, project?.id);
    
    // Vérifiez si project est bien défini
    if (!project || !project.id) {
      console.error('❌ Project is undefined or missing ID');
      setModalTitle('Erreur');
      setModalMessage('Projet introuvable');
      setShowErrorModal(true);
      return;
    }

    // Utiliser le modal personnalisé pour la confirmation
    setProjectToDelete(project);
    setShowDeleteModal(true);
  };

  const confirmDelete = async (project) => {
    console.log('🗑️ confirmDelete called for:', project?.id);
    setDeleting(true);
    setShowDeleteModal(false); // Fermer le modal de confirmation
    
    try {
      console.log('🔍 Getting user token...');
      const token = await user.getIdToken();
      console.log('✅ Token obtained');
      
      const url = `https://firestore.googleapis.com/v1/projects/camkit-dzp090/databases/(default)/documents/projects/${project.id}`;
      console.log('🌐 DELETE URL:', url);
      
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log('📡 Response status:', response.status);
      console.log('📡 Response ok:', response.ok);
      
      if (response.ok) {
        console.log('✅ Project deleted successfully');
        
        // Si c'était le projet sélectionné, le désélectionner
        if (selectedProject?.id === project.id) {
          console.log('🔄 Deselecting current project');
          selectProject(null);
        }
        
        // Recharger la liste
        console.log('🔄 Refreshing projects list');
        await fetchProjects();
        
        setModalTitle('Suppression réussie');
        setModalMessage(`Le projet "${project.name}" a été supprimé avec succès.`);
        setShowSuccessModal(true);
      } else {
        const errorText = await response.text();
        console.error('❌ Delete failed:', response.status, errorText);
        
        let errorMessage = 'Erreur inconnue';
        try {
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.error?.message || errorMessage;
        } catch (e) {
          errorMessage = errorText || errorMessage;
        }
        
        setModalTitle('Erreur de suppression');
        setModalMessage(`Impossible de supprimer le projet: ${errorMessage}`);
        setShowErrorModal(true);
      }
    } catch (error) {
      console.error('❌ Error in confirmDelete:', error);
      setModalTitle('Erreur de suppression');
      setModalMessage(`Impossible de supprimer le projet: ${error.message}`);
      setShowErrorModal(true);
    } finally {
      setDeleting(false);
      setProjectToDelete(null);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'En préparation':
        return <Clock size={16} color="#f59e0b" />;
      case 'En production':
        return <Play size={16} color="#3b82f6" />;
      case 'Post-production':
        return <Edit3 size={16} color="#8b5cf6" />;
      case 'Terminé':
        return <CheckCircle size={16} color="#10b981" />;
      default:
        return <Folder size={16} color="#6b7280" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'En préparation':
        return '#fef3c7';
      case 'En production':
        return '#dbeafe';
      case 'Post-production':
        return '#e9d5ff';
      case 'Terminé':
        return '#d1fae5';
      default:
        return '#f3f4f6';
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    try {
      const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
      if (isNaN(date.getTime())) return '';
      return date.toLocaleDateString('fr-CA');
    } catch (error) {
      console.error('Error formatting date:', error);
      return '';
    }
  };

  const renderOptionalField = (label, value) => {
    if (!value || typeof value !== 'string' || !value.trim()) {
      return null;
    }
    return (
      <Text style={styles.infoText}>{label}: {String(value)}</Text>
    );
  };

  const renderProjectCard = (project) => {
    // Validation stricte des données
    if (!project || !project.id || !project.name) {
      return null;
    }

    return (
      <View key={project.id} style={[
        styles.projectCard,
        selectedProject?.id === project.id && styles.selectedCard
      ]}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <Text style={styles.projectName} numberOfLines={2}>
              {String(project.name)}
            </Text>
            <Text style={styles.productionType}>
              {String(project.productionType || '')}
            </Text>
          </View>
          {selectedProject?.id === project.id && (
            <View style={styles.selectedBadge}>
              <CheckCircle size={20} color="#10b981" />
              <Text style={styles.selectedText}>Actuel</Text>
            </View>
          )}
        </View>

        <Text style={styles.projectDescription} numberOfLines={3}>
          {String(project.description || '')}
        </Text>

        <View style={styles.projectMeta}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(project.status) }]}>
            {getStatusIcon(project.status)}
            <Text style={styles.statusText}>
              {String(project.status || 'En préparation')}
            </Text>
          </View>
          {project.startDate && (
            <View style={styles.dateInfo}>
              <Calendar size={14} color="#6b7280" />
              <Text style={styles.dateText}>
                {formatDate(project.startDate)}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.additionalInfo}>
          {renderOptionalField('Rôle', project.role)}
          {renderOptionalField('Producteur', project.producteur)}
        </View>

        <View style={styles.cardActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.selectButton]}
            onPress={() => handleSelectProject(project)}
          >
            <Text style={styles.selectButtonText}>
              {selectedProject?.id === project.id ? 'Sélectionné' : 'Sélectionner'}
            </Text>
          </TouchableOpacity>
          <View style={styles.actionButtonsRight}>
            <TouchableOpacity
              style={[styles.actionButton, styles.editButton]}
              onPress={() => router.push(`/project/${project.id}/edit`)}
            >
              <Edit3 size={16} color="#3b82f6" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton, deleting && styles.disabledButton]}
              onPress={() => {
                console.log('🎯 Delete button touched for project:', project?.name);
                if (!deleting) {
                  handleDeleteProject(project);
                }
              }}
              disabled={deleting}
            >
              {deleting ? (
                <ActivityIndicator size={16} color="#ef4444" />
              ) : (
                <Trash2 size={16} color="#ef4444" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#f97316" />
        <Text style={styles.loadingText}>Chargement des projets...</Text>
      </View>
    );
  }

  return (
    <>
      <ScrollView 
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header de la page avec le nouveau composant */}
        <PageHeader
          title="Gestion Des Projets"
          subtitle={
            selectedProject 
              ? `Projet actuel: ${selectedProject.name}`
              : 'Veuillez choisir un projet'
          }
          backgroundColor="#f97316"
          rightComponent={
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => router.push('/project/create')}
            >
              <Plus size={20} color="white" />
              <Text style={styles.addButtonText}>Nouveau</Text>
            </TouchableOpacity>
          }
        />

        {/* Grille des projets */}
        {projects.length === 0 ? (
          <View style={styles.emptyState}>
            <Folder size={64} color="#d1d5db" />
            <Text style={styles.emptyTitle}>Aucun projet</Text>
            <Text style={styles.emptySubtitle}>
              Créez votre premier projet pour commencer
            </Text>
            <TouchableOpacity
              style={styles.createFirstButton}
              onPress={() => router.push('/project/create')}
            >
              <Plus size={20} color="white" />
              <Text style={styles.createFirstButtonText}>Créer un projet</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.projectsGrid}>
            {Array.isArray(projects) && projects.length > 0 ? (
              projects.filter(project => project && project.id).map(renderProjectCard)
            ) : null}
          </View>
        )}
      </ScrollView>

      {/* Modal de confirmation de suppression */}
      <CustomModal
        visible={showDeleteModal}
        type="confirm"
        title="Supprimer le projet"
        message={`Êtes-vous sûr de vouloir supprimer "${projectToDelete?.name}" ?\n\nCette action est irréversible.`}
        onClose={() => {
          setShowDeleteModal(false);
          setProjectToDelete(null);
        }}
        primaryButton={{
          text: "Supprimer",
          onPress: () => confirmDelete(projectToDelete)
        }}
        secondaryButton={{
          text: "Annuler",
          onPress: () => {
            setShowDeleteModal(false);
            setProjectToDelete(null);
          }
        }}
      />

      {/* Modal de succès */}
      <CustomModal
        visible={showSuccessModal}
        type="success"
        title={modalTitle}
        message={modalMessage}
        onClose={() => setShowSuccessModal(false)}
        primaryButton={{
          text: "Parfait !",
          onPress: () => setShowSuccessModal(false)
        }}
      />

      {/* Modal d'erreur */}
      <CustomModal
        visible={showErrorModal}
        type="error"
        title={modalTitle}
        message={modalMessage}
        onClose={() => setShowErrorModal(false)}
        primaryButton={{
          text: "Réessayer",
          onPress: () => {
            setShowErrorModal(false);
            fetchProjects();
          }
        }}
        secondaryButton={{
          text: "Fermer",
          onPress: () => setShowErrorModal(false)
        }}
      />

      {/* Modal d'information */}
      <CustomModal
        visible={showInfoModal}
        type="info"
        title={modalTitle}
        message={modalMessage}
        onClose={() => setShowInfoModal(false)}
        primaryButton={{
          text: "Compris",
          onPress: () => setShowInfoModal(false)
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6b7280',
  },

  addButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },

  addButtonText: {
    color: 'white',
    fontWeight: '600',
    marginLeft: 8,
  },

  projectsGrid: {
    padding: 16,
    paddingTop: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: isTablet ? 'flex-start' : 'center',
  },

  projectCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    margin: 8,
    width: isTablet ? (width - 64) / 3 : width - 32,
    minHeight: 200,
    ...shadows.small,
    elevation: 3,
  },

  selectedCard: {
    borderColor: '#10b981',
    borderWidth: 2,
    ...shadows.colored('#10b981', 0.2),
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },

  cardHeaderLeft: {
    flex: 1,
    marginRight: 8,
  },

  projectName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },

  productionType: {
    fontSize: 14,
    color: '#f97316',
    fontWeight: '600',
  },

  selectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },

  selectedText: {
    fontSize: 12,
    color: '#10b981',
    fontWeight: '600',
    marginLeft: 4,
  },

  projectDescription: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    marginBottom: 12,
  },

  projectMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    flexWrap: 'wrap',
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 4,
  },

  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
    color: '#374151',
  },

  dateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },

  dateText: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
  },

  additionalInfo: {
    marginBottom: 12,
  },

  infoText: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },

  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
  },

  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  selectButton: {
    backgroundColor: '#f97316',
    flex: 1,
    marginRight: 8,
  },

  selectButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },

  actionButtonsRight: {
    flexDirection: 'row',
  },

  editButton: {
    backgroundColor: '#dbeafe',
    marginRight: 8,
  },

  deleteButton: {
    backgroundColor: '#fee2e2',
  },

  disabledButton: {
    opacity: 0.5,
  },

  emptyState: {
    alignItems: 'center',
    padding: 40,
    marginTop: 40,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },

  emptySubtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },

  createFirstButton: {
    backgroundColor: '#f97316',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },

  createFirstButtonText: {
    color: 'white',
    fontWeight: '600',
    marginLeft: 8,
    fontSize: 16,
  },
});