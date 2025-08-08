// app/project/[id]/edit.jsx
import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Picker } from '@react-native-picker/picker';
import { Calendar, Save, X } from 'lucide-react-native';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../../../../contexts/AuthContext';
import { useProject } from '../../../../contexts/ProjectContext';
import { db } from '../../../../firebase/firebase';
import { shadows } from '../../../../utils/styleUtils';

const PRODUCTION_TYPES = [
  'Film de fiction',
  'Documentaire',
  'Série TV',
  'Court-métrage',
  'Publicité/Commercial',
  'Clip musical',
  'Film corporatif',
  'Web série'
];

const STATUS_OPTIONS = [
  'En préparation',
  'En production',
  'Post-production',
  'Terminé'
];

export default function EditProject() {
  const { id } = useLocalSearchParams();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    productionType: PRODUCTION_TYPES[0],
    role: '',
    producteur: '',
    status: 'En préparation',
    budget: '',
    location: '',
    team: []
  });
  
  const [dates, setDates] = useState({
    startDate: null,
    endDate: null
  });
  
  const [dateInputs, setDateInputs] = useState({
    startDate: '',
    endDate: ''
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [teamMember, setTeamMember] = useState('');
  
  const { user } = useAuth();
  const { selectedProject, selectProject } = useProject();
  const router = useRouter();

  useEffect(() => {
    loadProject();
  }, [id]);

  const loadProject = async () => {
    try {
      console.log('🔍 Loading project with ID:', id);
      
      // Récupérer le projet via REST API
      const response = await fetch(
        `https://firestore.googleapis.com/v1/projects/camkit-dzp090/databases/(default)/documents/projects/${id}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${await user.getIdToken()}`
          }
        }
      );

      if (!response.ok) {
        console.error('❌ Project not found');
        Alert.alert('Erreur', 'Projet non trouvé');
        router.back();
        return;
      }

      const projectDoc = await response.json();
      console.log('📄 Project loaded:', projectDoc);
      
      // Extraire les données du format Firestore
      const fields = projectDoc.fields || {};
      const projectData = {
        name: fields.name?.stringValue || '',
        description: fields.description?.stringValue || '',
        productionType: fields.productionType?.stringValue || 'Film de fiction',
        role: fields.role?.stringValue || '',
        producteur: fields.producteur?.stringValue || '',
        status: fields.status?.stringValue || 'En préparation',
        budget: fields.budget?.doubleValue ? fields.budget.doubleValue.toString() : '',
        location: fields.location?.stringValue || '',
        team: fields.team?.arrayValue?.values?.map(v => v.stringValue) || [],
        userId: fields.userId?.stringValue || ''
      };

      // Vérifier que l'utilisateur est le propriétaire
      if (projectData.userId !== user.uid) {
        Alert.alert('Erreur', 'Vous n\'avez pas accès à ce projet');
        router.back();
        return;
      }

      setFormData(projectData);

      // Gérer les dates
      const startDate = fields.startDate?.timestampValue ? new Date(fields.startDate.timestampValue) : null;
      const endDate = fields.endDate?.timestampValue ? new Date(fields.endDate.timestampValue) : null;
      
      setDates({
        startDate,
        endDate
      });

      setDateInputs({
        startDate: startDate ? startDate.toISOString().split('T')[0] : '',
        endDate: endDate ? endDate.toISOString().split('T')[0] : ''
      });

      console.log('✅ Project data loaded successfully');

    } catch (error) {
      console.error('❌ Error loading project:', error);
      Alert.alert('Erreur', 'Impossible de charger le projet');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleDateInputChange = (text, type) => {
    // Permettre la saisie de tous les caractères
    setDateInputs(prev => ({ ...prev, [`${type}Date`]: text }));
    
    // Vérifier le format complet YYYY-MM-DD seulement quand c'est complet
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    
    if (text === '') {
      setDates(prev => ({ ...prev, [`${type}Date`]: null }));
    } else if (dateRegex.test(text)) {
      const date = new Date(text);
      if (!isNaN(date.getTime())) {
        setDates(prev => ({ ...prev, [`${type}Date`]: date }));
      } else {
        // Date invalide mais on garde le texte pour permettre la correction
        setDates(prev => ({ ...prev, [`${type}Date`]: null }));
      }
    } else {
      // Format incomplet, on garde le texte mais pas de date valide
      setDates(prev => ({ ...prev, [`${type}Date`]: null }));
    }
  };

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDateChange = (event, selectedDate, type) => {
    setShowDatePicker(prev => ({ ...prev, [type]: false }));
    
    if (selectedDate) {
      setDates(prev => ({ ...prev, [`${type}Date`]: selectedDate }));
    }
  };

  const addTeamMember = () => {
    if (teamMember.trim()) {
      setFormData(prev => ({
        ...prev,
        team: [...prev.team, teamMember.trim()]
      }));
      setTeamMember('');
    }
  };

  const removeTeamMember = (index) => {
    setFormData(prev => ({
      ...prev,
      team: prev.team.filter((_, i) => i !== index)
    }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      Alert.alert('Erreur', 'Le nom du projet est obligatoire');
      return false;
    }
    
    if (!formData.description.trim()) {
      Alert.alert('Erreur', 'La description est obligatoire');
      return false;
    }
    
    if (!formData.productionType) {
      Alert.alert('Erreur', 'Le type de production est obligatoire');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    setSaving(true);
    
    try {
      const projectData = {
        fields: {
          name: { stringValue: formData.name },
          description: { stringValue: formData.description },
          productionType: { stringValue: formData.productionType },
          userId: { stringValue: user.uid },
          role: { stringValue: formData.role || '' },
          producteur: { stringValue: formData.producteur || '' },
          status: { stringValue: formData.status },
          budget: formData.budget ? { doubleValue: parseFloat(formData.budget) } : { nullValue: null },
          location: { stringValue: formData.location || '' },
          team: { arrayValue: { values: formData.team.map(member => ({ stringValue: member })) } },
          startDate: dates.startDate ? { timestampValue: dates.startDate.toISOString() } : { nullValue: null },
          endDate: dates.endDate ? { timestampValue: dates.endDate.toISOString() } : { nullValue: null },
          updatedAt: { timestampValue: new Date().toISOString() }
        }
      };
      
      console.log('📝 Updating project data:', projectData);
      
      const response = await fetch(
        `https://firestore.googleapis.com/v1/projects/camkit-dzp090/databases/(default)/documents/projects/${id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${await user.getIdToken()}`
          },
          body: JSON.stringify(projectData)
        }
      );
      
      if (response.ok) {
        console.log('✅ Project updated successfully');
        
        // Si c'est le projet actuellement sélectionné, mettre à jour le contexte
        if (selectedProject?.id === id) {
          const updatedProject = {
            id,
            name: formData.name,
            description: formData.description,
            productionType: formData.productionType,
            role: formData.role,
            producteur: formData.producteur,
            status: formData.status,
            budget: formData.budget ? parseFloat(formData.budget) : null,
            location: formData.location,
            team: formData.team,
            startDate: dates.startDate,
            endDate: dates.endDate,
            userId: user.uid
          };
          selectProject(updatedProject);
        }
        
        Alert.alert(
          'Succès',
          'Projet modifié avec succès!',
          [{ text: 'OK', onPress: () => router.back() }]
        );
        router.push('/(protected)/projects');
      } else {
        const error = await response.json();
        console.error('❌ REST API Error:', error);
        Alert.alert('Erreur', `Impossible de modifier le projet: ${error.error?.message || 'Erreur inconnue'}`);
      }
      
    } catch (error) {
      console.error('❌ Erreur lors de la modification:', error);
      Alert.alert('Erreur', `Impossible de modifier le projet: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#f97316" />
        <Text style={styles.loadingText}>Chargement du projet...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Modifier le Projet</Text>
          <Text style={styles.subtitle}>Mettez à jour les informations du projet</Text>
        </View>

        {/* Champs obligatoires */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informations principales *</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nom du projet *</Text>
            <TextInput
              style={styles.input}
              value={formData.name}
              onChangeText={(value) => updateFormData('name', value)}
              placeholder="Ex: Court-métrage 'Lumière'"
              maxLength={100}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.description}
              onChangeText={(value) => updateFormData('description', value)}
              placeholder="Décrivez votre projet..."
              multiline
              numberOfLines={4}
              maxLength={500}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Type de production *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.productionType}
                onValueChange={(value) => updateFormData('productionType', value)}
                style={styles.picker}
              >
                {PRODUCTION_TYPES.map((type) => (
                  <Picker.Item key={type} label={type} value={type} />
                ))}
              </Picker>
            </View>
          </View>
        </View>

        {/* Champs optionnels */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Détails du projet</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Votre rôle</Text>
            <TextInput
              style={styles.input}
              value={formData.role}
              onChangeText={(value) => updateFormData('role', value)}
              placeholder="Ex: Réalisateur, Producteur, Assistant..."
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Producteur</Text>
            <TextInput
              style={styles.input}
              value={formData.producteur}
              onChangeText={(value) => updateFormData('producteur', value)}
              placeholder="Nom du producteur"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Statut</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.status}
                onValueChange={(value) => updateFormData('status', value)}
                style={styles.picker}
              >
                {STATUS_OPTIONS.map((status) => (
                  <Picker.Item key={status} label={status} value={status} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Budget ($)</Text>
            <TextInput
              style={styles.input}
              value={formData.budget}
              onChangeText={(value) => updateFormData('budget', value)}
              placeholder="Budget estimé"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Lieu de tournage</Text>
            <TextInput
              style={styles.input}
              value={formData.location}
              onChangeText={(value) => updateFormData('location', value)}
              placeholder="Ex: Montréal, QC"
            />
          </View>
        </View>

        {/* Dates */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Planning</Text>
          
          <View style={styles.dateRow}>
            <View style={styles.dateGroup}>
              <Text style={styles.label}>Date de début</Text>
              <View style={styles.dateInputContainer}>
                <Calendar size={20} color="#6b7280" style={styles.dateIcon} />
                <TextInput
                  style={styles.dateInput}
                  value={dateInputs.startDate}
                  onChangeText={(text) => handleDateInputChange(text, 'start')}
                  placeholder="YYYY-MM-DD"
                  maxLength={10}
                />
              </View>
              <Text style={styles.dateHint}>Format: YYYY-MM-DD</Text>
            </View>

            <View style={styles.dateGroup}>
              <Text style={styles.label}>Date de fin</Text>
              <View style={styles.dateInputContainer}>
                <Calendar size={20} color="#6b7280" style={styles.dateIcon} />
                <TextInput
                  style={styles.dateInput}
                  value={dateInputs.endDate}
                  onChangeText={(text) => handleDateInputChange(text, 'end')}
                  placeholder="YYYY-MM-DD"
                  maxLength={10}
                />
              </View>
              <Text style={styles.dateHint}>Format: YYYY-MM-DD</Text>
            </View>
          </View>
        </View>

        {/* Équipe */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Équipe</Text>
          
          <View style={styles.teamInputRow}>
            <TextInput
              style={[styles.input, styles.teamInput]}
              value={teamMember}
              onChangeText={setTeamMember}
              placeholder="Nom d'un membre de l'équipe"
              onSubmitEditing={addTeamMember}
            />
            <TouchableOpacity
              style={styles.addTeamButton}
              onPress={addTeamMember}
            >
              <Text style={styles.addTeamButtonText}>Ajouter</Text>
            </TouchableOpacity>
          </View>

          {formData.team.map((member, index) => (
            <View key={index} style={styles.teamMember}>
              <Text style={styles.teamMemberText}>{member}</Text>
              <TouchableOpacity
                onPress={() => removeTeamMember(index)}
                style={styles.removeButton}
              >
                <X size={16} color="#ef4444" />
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Boutons d'action */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => router.back()}
          >
            <Text style={styles.cancelButtonText}>Annuler</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.saveButton]}
            onPress={handleSubmit}
            disabled={saving}
          >
            <Save size={20} color="white" />
            <Text style={styles.saveButtonText}>
              {saving ? 'Sauvegarde...' : 'Sauvegarder'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Date Pickers - Supprimé car on utilise des inputs texte */}
      </ScrollView>
    </KeyboardAvoidingView>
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

  scrollView: {
    flex: 1,
  },

  header: {
    backgroundColor: '#f97316',
    padding: 20,
    paddingTop: 60,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },

  subtitle: {
    fontSize: 16,
    color: 'white',
    opacity: 0.9,
  },

  section: {
    backgroundColor: 'white',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    ...shadows.medium,
    elevation: 3,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },

  inputGroup: {
    marginBottom: 16,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },

  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
  },

  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },

  pickerContainer: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },

  picker: {
    height: 50,
  },

  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  dateGroup: {
    flex: 1,
    marginHorizontal: 4,
  },

  dateInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
  },

  dateIcon: {
    marginRight: 8,
  },

  dateInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
  },

  dateHint: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },

  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#ffffff',
  },

  dateButtonText: {
    marginLeft: 8,
    fontSize: 16,
    color: '#374151',
  },

  teamInputRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },

  teamInput: {
    flex: 1,
    marginRight: 8,
  },

  addTeamButton: {
    backgroundColor: '#f97316',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
  },

  addTeamButtonText: {
    color: 'white',
    fontWeight: '600',
  },

  teamMember: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },

  teamMemberText: {
    fontSize: 16,
    color: '#374151',
  },

  removeButton: {
    padding: 4,
  },

  actionButtons: {
    flexDirection: 'row',
    padding: 16,
    paddingBottom: 32,
  },

  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },

  cancelButton: {
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },

  cancelButtonText: {
    color: '#374151',
    fontWeight: '600',
    fontSize: 16,
  },

  saveButton: {
    backgroundColor: '#f97316',
  },

  saveButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 8,
  },
});