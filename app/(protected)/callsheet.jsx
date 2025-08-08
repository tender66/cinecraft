// app/callsheet.jsx - Version corrigée avec structure simple
import React, { useState, useEffect } from 'react';
import { ScrollView, View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Plus, Share, Download, Clock, MapPin, Sun, Users, Camera, Calendar,
  Edit3, Eye, Send, Copy, Trash2, AlertCircle, CloudRain, Wind, Droplets,
  Phone, Navigation, Car, Home, Briefcase, Star, RefreshCw
} from 'lucide-react-native';
import PageHeader from '../../components/PageHeader';
import CallSheetEditor from '../../components/CallSheetEditor';
import { useCallSheet } from '../../hooks/useCallSheet';
import { useProject } from '../../contexts/ProjectContext';
import { usePermissions } from '../services/permissionsManager';
import { useWeather } from '../services/weatherService';
import { useCallSheetPDF } from '../services/productionPdfService';
import CallSheetNavigator from '../../components/CallSheetNavigator';
import PermissionsDebug from '../../components/PermissionsDebug';

// Composant pour afficher une section
const Section = ({ title, children, icon: Icon, editMode, onEdit, loading }) => (
  <View style={styles.section}>
    <View style={styles.sectionHeader}>
      <View style={styles.sectionTitleContainer}>
        {Icon && <Icon size={18} color="#3b82f6" />}
        <Text style={styles.sectionTitle}>{title}</Text>
        {loading && <ActivityIndicator size="small" color="#3b82f6" />}
      </View>
      {editMode && onEdit && (
        <TouchableOpacity onPress={onEdit} style={styles.editButton}>
          <Edit3 size={16} color="#6b7280" />
        </TouchableOpacity>
      )}
    </View>
    {children}
  </View>
);

// Composant pour afficher les informations météo
const WeatherSection = ({ weather, editMode, onRefresh, loading }) => (
  <Section 
    title="Météo" 
    icon={Sun} 
    editMode={editMode} 
    loading={loading}
    onEdit={onRefresh}
  >
    <View style={styles.weatherContainer}>
      <View style={styles.weatherMain}>
        <Text style={styles.temperature}>
          {weather?.temp ? `${weather.temp}°C` : '--'}
        </Text>
        <Text style={styles.weatherCondition}>
          {weather?.condition || 'Indisponible'}
        </Text>
      </View>
      
      <View style={styles.weatherDetails}>
        <View style={styles.weatherItem}>
          <CloudRain size={14} color="#6b7280" />
          <Text style={styles.weatherText}>{weather?.rainChance || 0}% pluie</Text>
        </View>
        <View style={styles.weatherItem}>
          <Wind size={14} color="#6b7280" />
          <Text style={styles.weatherText}>{weather?.windSpeed || 0} km/h</Text>
        </View>
        <View style={styles.weatherItem}>
          <Droplets size={14} color="#6b7280" />
          <Text style={styles.weatherText}>{weather?.humidity || 0}%</Text>
        </View>
      </View>
      
      <View style={styles.sunTimes}>
        <Text style={styles.sunTime}>Lever: {weather?.sunrise || '--'}</Text>
        <Text style={styles.sunTime}>Coucher: {weather?.sunset || '--'}</Text>
      </View>
      
      {weather?.error && (
        <View style={styles.weatherError}>
          <AlertCircle size={14} color="#ef4444" />
          <Text style={styles.weatherErrorText}>Données météo indisponibles</Text>
        </View>
      )}
    </View>
  </Section>
);

// Composant pour afficher les lieux
const LocationsSection = ({ locations, editMode }) => (
  <Section title="Lieux & Contacts" icon={MapPin} editMode={editMode}>
    {locations && Object.entries(locations).map(([key, location]) => (
      <View key={key} style={styles.locationItem}>
        <View style={styles.locationHeader}>
          <Text style={styles.locationTitle}>
            {key === 'productionOffice' ? 'Bureau Production' :
             key === 'nearestHospital' ? 'Hôpital le Plus Proche' :
             key === 'crewParking' ? 'Parking Équipe' : 'Basecamp'}
          </Text>
          {location.phone && (
            <TouchableOpacity 
              style={styles.phoneButton}
              onPress={() => {
                const phoneUrl = `tel:${location.phone}`;
                Linking.openURL(phoneUrl);
              }}
            >
              <Phone size={14} color="#3b82f6" />
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.locationAddress}>{location.address}</Text>
        {location.instructions && (
          <Text style={styles.locationInstructions}>{location.instructions}</Text>
        )}
      </View>
    ))}
  </Section>
);

// Composant pour afficher le planning
const ScheduleSection = ({ schedule, editMode }) => (
  <Section title="Planning du Jour" icon={Calendar} editMode={editMode}>
    {schedule && schedule.map((scene, index) => (
      <View key={index} style={styles.sceneItem}>
        <View style={styles.sceneHeader}>
          <View style={styles.sceneNumberContainer}>
            <Text style={styles.sceneNumber}>{scene.number}</Text>
            <Text style={styles.sceneType}>{scene.type}</Text>
          </View>
          <View style={styles.scenePages}>
            <Text style={styles.pagesText}>{scene.pages} pgs</Text>
          </View>
        </View>
        
        <Text style={styles.sceneDescription}>{scene.description}</Text>
        
        <View style={styles.sceneDetails}>
          <View style={styles.sceneDetailItem}>
            <MapPin size={12} color="#6b7280" />
            <Text style={styles.sceneDetailText}>{scene.location}</Text>
          </View>
          <View style={styles.sceneDetailItem}>
            <Clock size={12} color="#6b7280" />
            <Text style={styles.sceneDetailText}>{scene.timeRange}</Text>
          </View>
          <View style={styles.sceneDetailItem}>
            <Users size={12} color="#6b7280" />
            <Text style={styles.sceneDetailText}>Cast: {scene.cast?.join(', ')}</Text>
          </View>
        </View>
      </View>
    ))}
  </Section>
);

// Composant pour afficher la distribution
const CastSection = ({ cast, editMode }) => (
  <Section title="Distribution" icon={Star} editMode={editMode}>
    {cast && cast.map((actor, index) => (
      <View key={index} style={styles.castItem}>
        <View style={styles.castHeader}>
          <View>
            <Text style={styles.castName}>{actor.name}</Text>
            <Text style={styles.castCharacter}>{actor.character}</Text>
          </View>
          <Text style={styles.castStatus}>{actor.status}</Text>
        </View>
        
        <View style={styles.castTimes}>
          <View style={styles.castTimeItem}>
            <Text style={styles.castTimeLabel}>Pickup:</Text>
            <Text style={styles.castTime}>{actor.pickup || '-'}</Text>
          </View>
          <View style={styles.castTimeItem}>
            <Text style={styles.castTimeLabel}>Call:</Text>
            <Text style={styles.castTime}>{actor.call}</Text>
          </View>
          <View style={styles.castTimeItem}>
            <Text style={styles.castTimeLabel}>Ready:</Text>
            <Text style={styles.castTime}>{actor.ready}</Text>
          </View>
          <View style={styles.castTimeItem}>
            <Text style={styles.castTimeLabel}>Wrap:</Text>
            <Text style={styles.castTime}>{actor.wrap || '-'}</Text>
          </View>
        </View>
        
        {actor.notes && (
          <Text style={styles.castNotes}>{actor.notes}</Text>
        )}
      </View>
    ))}
  </Section>
);

export default function CallSheetScreen() {
  const router = useRouter();
  const { currentProject, selectedProject } = useProject();
  const project = currentProject || selectedProject;
  const { callSheets, loading, canEdit, createCallSheet, updateCallSheet, publishCallSheet, getCallSheet } = useCallSheet();
  const { permissions } = usePermissions();
  const { generatePDF, loading: pdfLoading, error: pdfError } = useCallSheetPDF();
  
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [currentCallSheet, setCurrentCallSheet] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Hook météo pour la localisation principale du projet
  const { weather, loading: weatherLoading, refetch: refetchWeather } = useWeather(
    currentCallSheet?.locations?.productionOffice?.address,
    selectedDate
  );

  // Charger la call sheet pour la date sélectionnée
  const loadCallSheet = async () => {
    try {
      const callSheet = await getCallSheet(selectedDate);
      if (callSheet) {
        setCurrentCallSheet(callSheet);
      } else {
        setCurrentCallSheet(null);
      }
    } catch (error) {
      console.error('Erreur chargement call sheet:', error);
    }
  };

  useEffect(() => {
    loadCallSheet();
  }, [selectedDate]);

  // Mettre à jour automatiquement la météo si elle a changé
  useEffect(() => {
    if (weather && currentCallSheet && editMode) {
      const updatedCallSheet = {
        ...currentCallSheet,
        weather: {
          ...currentCallSheet.weather,
          ...weather
        }
      };
      setCurrentCallSheet(updatedCallSheet);
    }
  }, [weather]);

  const handleCreateNew = () => {
    Alert.alert(
      'Nouvelle Call Sheet',
      `Créer une nouvelle call sheet pour le ${selectedDate} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Créer', 
          onPress: async () => {
            try {
              const newCallSheet = await createCallSheet(selectedDate);
              setCurrentCallSheet(newCallSheet);
              setEditMode(true);
              setShowEditor(true);
            } catch (error) {
              Alert.alert('Erreur', 'Impossible de créer la call sheet');
            }
          }
        }
      ]
    );
  };

  const handleEdit = () => {
    if (currentCallSheet) {
      setShowEditor(true);
    }
  };

  const handleSaveEditor = async (updatedData) => {
    try {
      await updateCallSheet(selectedDate, updatedData);
      setCurrentCallSheet(updatedData);
      setShowEditor(false);
      Alert.alert('Succès', 'Call sheet sauvegardée');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de sauvegarder');
      throw error;
    }
  };

  const handlePublish = () => {
    Alert.alert(
      'Publier Call Sheet',
      'Une fois publiée, la call sheet sera accessible à toute l\'équipe. Continuer ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Publier', 
          onPress: async () => {
            try {
              await publishCallSheet(selectedDate);
              await loadCallSheet();
              Alert.alert('Succès', 'Call sheet publiée avec succès');
            } catch (error) {
              Alert.alert('Erreur', 'Impossible de publier la call sheet');
            }
          }
        }
      ]
    );
  };

  const handleShare = async () => {
    if (!currentCallSheet) return;

    try {
      const result = await generatePDF(currentCallSheet, { 
        method: 'auto', 
        shareAfterGeneration: true 
      });
      
      if (result.success) {
        Alert.alert(
          'Call Sheet Partagée !',
          result.method === 'web-pdf' 
            ? 'PDF téléchargé avec succès' 
            : 'Call sheet partagée avec succès'
        );
      }
    } catch (error) {
      Alert.alert('Erreur', `Impossible de partager: ${error.message}`);
    }
  };

  const handleDownload = async () => {
    if (!currentCallSheet) return;

    try {
      const result = await generatePDF(currentCallSheet, { 
        method: 'auto', 
        shareAfterGeneration: false 
      });
      
      if (result.success) {
        Alert.alert(
          'Call Sheet Générée !',
          result.method === 'web-pdf' 
            ? `PDF téléchargé: ${result.fileName}` 
            : result.method === 'expo-print'
            ? 'PDF généré avec succès'
            : 'Call sheet ouverte pour impression'
        );
      }
    } catch (error) {
      Alert.alert('Erreur', `Impossible de télécharger: ${error.message}`);
    }
  };

  const handleRefreshWeather = async () => {
    setRefreshing(true);
    try {
      await refetchWeather();
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de mettre à jour la météo');
    } finally {
      setRefreshing(false);
    }
  };

  // Affichage si pas de call sheet pour cette date
  if (!currentCallSheet) {
    return (
      <ScrollView style={styles.container}>
     

        {/* Page Header */}
        <PageHeader
          title="Call Sheet"
          subtitle={`Aucune call sheet pour le ${selectedDate}`}
          backgroundColor="#6b7280"
          showCurrentProject={true}
          rightComponent={
            permissions?.canEdit && (
              <TouchableOpacity style={styles.addButton} onPress={handleCreateNew}>
                <Plus size={18} color="white" />
                <Text style={styles.addButtonText}>Créer</Text>
              </TouchableOpacity>
            )
          }
        />

           {/* Navigateur de Call Sheets */}
        <CallSheetNavigator
          callSheets={callSheets || []}
          selectedDate={selectedDate}
          onDateSelect={setSelectedDate}
          onCreateNew={handleCreateNew}
          canEdit={permissions?.canEdit || false}
        />

        {/* Contenu */}
        <View style={styles.content}>
          <View style={styles.emptyState}>
            <Calendar size={48} color="#9ca3af" />
            <Text style={styles.emptyTitle}>Aucune call sheet</Text>
            <Text style={styles.emptySubtitle}>
              Il n'y a pas encore de call sheet pour cette date.
            </Text>
            {permissions?.canEdit && (
              <TouchableOpacity style={styles.createButton} onPress={handleCreateNew}>
                <Plus size={20} color="white" />
                <Text style={styles.createButtonText}>Créer une call sheet</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Navigateur de Call Sheets */}
      <CallSheetNavigator
        callSheets={callSheets || []}
        selectedDate={selectedDate}
        onDateSelect={setSelectedDate}
        onCreateNew={handleCreateNew}
        canEdit={permissions?.canEdit || false}
      />

      {/* Page Header avec informations détaillées */}
      <PageHeader
        title="Call Sheet"
        subtitle={`${currentCallSheet.basicInfo?.projectTitle || 'Projet'} • Jour ${currentCallSheet.basicInfo?.shootingDay || 1} de ${currentCallSheet.basicInfo?.totalDays || 1}`}
        backgroundColor="#3b82f6"
        showCurrentProject={true}
        rightComponent={
          <View style={styles.headerActions}>
            {permissions?.canEdit && (
              <>
                {currentCallSheet.status === 'draft' ? (
                  <TouchableOpacity style={styles.publishButton} onPress={handlePublish}>
                    <Send size={18} color="white" />
                    <Text style={styles.buttonText}>Publier</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity style={styles.editModeButton} onPress={handleEdit}>
                    <Edit3 size={18} color="white" />
                  </TouchableOpacity>
                )}
              </>
            )}
            
            <TouchableOpacity 
              style={styles.shareButton} 
              onPress={handleShare}
              disabled={pdfLoading}
            >
              {pdfLoading ? (
                <ActivityIndicator size={18} color="white" />
              ) : (
                <Share size={18} color="white" />
              )}
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.downloadButton} 
              onPress={handleDownload}
              disabled={pdfLoading}
            >
              {pdfLoading ? (
                <ActivityIndicator size={18} color="white" />
              ) : (
                <Download size={18} color="white" />
              )}
            </TouchableOpacity>
            
            {permissions?.canEdit && (
              <TouchableOpacity style={styles.addButton} onPress={handleCreateNew}>
                <Plus size={18} color="white" />
                <Text style={styles.addButtonText}>Nouvelle</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      >
        {/* Informations rapides dans le header */}
        <View style={styles.quickInfo}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Calendar size={16} color="white" />
              <Text style={styles.infoText}>{currentCallSheet.basicInfo?.date || selectedDate}</Text>
            </View>
            <View style={styles.infoItem}>
              <Clock size={16} color="white" />
              <Text style={styles.infoText}>Crew Call: {currentCallSheet.basicInfo?.crewCall || 'N/A'}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Briefcase size={16} color="white" />
              <Text style={styles.infoText}>Script: {currentCallSheet.basicInfo?.scriptVersion || 'N/A'}</Text>
            </View>
            <View style={styles.infoItem}>
              <Sun size={16} color="white" />
              <Text style={styles.infoText}>
                {weather?.temp ? `${weather.temp}°C • ${weather.condition}` : 'Météo indisponible'}
              </Text>
            </View>
          </View>
        </View>
      </PageHeader>

      {/* Contenu principal */}
      <View style={styles.content}>
        {/* Statut de la call sheet */}
        <View style={styles.statusContainer}>
          <View style={[
            styles.statusBadge, 
            currentCallSheet.status === 'draft' ? styles.draftBadge : styles.publishedBadge
          ]}>
            <Text style={styles.statusText}>
              {currentCallSheet.status === 'draft' ? 'BROUILLON' : 'PUBLIÉE'}
            </Text>
          </View>
          
          {currentCallSheet.publishedAt && (
            <Text style={styles.publishedDate}>
              Publiée le {new Date(currentCallSheet.publishedAt.toDate()).toLocaleDateString('fr-CA')}
            </Text>
          )}
        </View>

        {/* Notes d'attention */}
        {currentCallSheet.notes?.attention && (
          <View style={styles.attentionSection}>
            <View style={styles.attentionHeader}>
              <AlertCircle size={18} color="#f59e0b" />
              <Text style={styles.attentionTitle}>ATTENTION:</Text>
            </View>
            <Text style={styles.attentionText}>
              {currentCallSheet.notes.attention}
            </Text>
          </View>
        )}

        {/* Sections principales */}
        <WeatherSection 
          weather={weather || currentCallSheet.weather}
          editMode={permissions?.canEdit && currentCallSheet.status === 'draft'}
          onRefresh={handleRefreshWeather}
          loading={weatherLoading || refreshing}
        />
        
        <LocationsSection 
          locations={currentCallSheet.locations} 
          editMode={permissions?.canEdit && currentCallSheet.status === 'draft'} 
        />
        
        <ScheduleSection 
          schedule={currentCallSheet.schedule} 
          editMode={permissions?.canEdit && currentCallSheet.status === 'draft'} 
        />
        
        <CastSection 
          cast={currentCallSheet.cast} 
          editMode={permissions?.canEdit && currentCallSheet.status === 'draft'} 
        />

        {/* Notes générales */}
        <Section title="Notes" icon={AlertCircle} editMode={permissions?.canEdit && currentCallSheet.status === 'draft'}>
          <Text style={styles.generalNotes}>
            {currentCallSheet.notes?.general || 'Aucune note générale.'}
          </Text>
        </Section>

        {/* Planning du lendemain */}
        {currentCallSheet.nextDay && currentCallSheet.nextDay.scenes?.length > 0 && (
          <Section title={`Jour ${(currentCallSheet.basicInfo?.shootingDay || 1) + 1} - Aperçu`} icon={Calendar}>
            <View style={styles.nextDayInfo}>
              <Text style={styles.nextDayDate}>{currentCallSheet.nextDay.date}</Text>
              <Text style={styles.nextDayLocation}>{currentCallSheet.nextDay.location}</Text>
            </View>
            {currentCallSheet.nextDay.scenes.map((scene, index) => (
              <View key={index} style={styles.nextDayScene}>
                <Text style={styles.nextDaySceneNumber}>{scene.number}</Text>
                <Text style={styles.nextDaySceneDesc}>{scene.description}</Text>
              </View>
            ))}
          </Section>
        )}

        {/* Footer avec informations légales */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Tous les horaires sont sujets à changement • 
            Pages totales: {currentCallSheet.schedule?.reduce((acc, scene) => {
              const pages = parseFloat(scene.pages) || 0;
              return acc + pages;
            }, 0).toFixed(1) || '0.0'}/8
          </Text>
        </View>
      </View>

      {/* Éditeur modal */}
      {showEditor && (
        <CallSheetEditor
          callSheetData={currentCallSheet}
          onSave={handleSaveEditor}
          onCancel={() => setShowEditor(false)}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  
  // Wrapper pour le contenu avec padding (comme dans tools.jsx)
  content: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: 20,
  },
  
  // Header actions
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  shareButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 20,
  },
  downloadButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 20,
  },
  editModeButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 20,
  },
  publishButton: {
    backgroundColor: '#10b981',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
  },
  addButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
  },
  addButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },

  // Quick info
  quickInfo: {
    marginTop: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  infoText: {
    color: 'white',
    fontSize: 12,
    opacity: 0.9,
    flexShrink: 1,
  },

  // Empty state
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    minHeight: 400,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  createButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },

  // Status
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  draftBadge: {
    backgroundColor: '#fef3c7',
  },
  publishedBadge: {
    backgroundColor: '#d1fae5',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  publishedDate: {
    fontSize: 12,
    color: '#6b7280',
  },

  // Attention section
  attentionSection: {
    backgroundColor: '#fef3c7',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#f59e0b',
    marginBottom: 20,
  },
  attentionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  attentionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#92400e',
  },
  attentionText: {
    fontSize: 13,
    color: '#92400e',
    lineHeight: 18,
  },

  // Sections
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  editButton: {
    padding: 4,
  },

  // Weather
  weatherContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  weatherMain: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  temperature: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  weatherCondition: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '500',
  },
  weatherDetails: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  weatherItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  weatherText: {
    fontSize: 12,
    color: '#6b7280',
  },
  sunTimes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  sunTime: {
    fontSize: 12,
    color: '#6b7280',
  },
  weatherError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    padding: 8,
    backgroundColor: '#fef2f2',
    borderRadius: 8,
  },
  weatherErrorText: {
    fontSize: 12,
    color: '#ef4444',
  },

  // Locations
  locationItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  locationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  phoneButton: {
    backgroundColor: '#eff6ff',
    padding: 8,
    borderRadius: 20,
  },
  locationAddress: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  locationInstructions: {
    fontSize: 12,
    color: '#9ca3af',
    fontStyle: 'italic',
  },

  // Schedule/Scenes
  sceneItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  sceneHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sceneNumberContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sceneNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  sceneType: {
    fontSize: 12,
    color: '#6b7280',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  scenePages: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  pagesText: {
    fontSize: 12,
    color: '#92400e',
    fontWeight: '600',
  },
  sceneDescription: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 12,
    lineHeight: 20,
  },
  sceneDetails: {
    gap: 6,
  },
  sceneDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sceneDetailText: {
    fontSize: 12,
    color: '#6b7280',
    flex: 1,
  },

  // Cast
  castItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  castHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  castName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  castCharacter: {
    fontSize: 14,
    color: '#6b7280',
  },
  castStatus: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3b82f6',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  castTimes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  castTimeItem: {
    alignItems: 'center',
    flex: 1,
  },
  castTimeLabel: {
    fontSize: 10,
    color: '#9ca3af',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  castTime: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
    marginTop: 2,
  },
  castNotes: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
    backgroundColor: '#f9fafb',
    padding: 8,
    borderRadius: 8,
  },

  // Next day
  nextDayInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
  },
  nextDayDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  nextDayLocation: {
    fontSize: 14,
    color: '#6b7280',
  },
  nextDayScene: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 8,
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 8,
  },
  nextDaySceneNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3b82f6',
    minWidth: 40,
  },
  nextDaySceneDesc: {
    fontSize: 13,
    color: '#374151',
    flex: 1,
  },

  // General notes
  generalNotes: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },

  // Footer
  footer: {
    marginTop: 32,
    paddingBottom: 32,
  },
  footerText: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'center',
    lineHeight: 18,
  },
});