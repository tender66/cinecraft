// app/project/create.jsx
import React, { useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { Picker } from '@react-native-picker/picker';
import { Calendar, Save, X } from 'lucide-react-native';
import SimpleDatePicker from '../../../components/SimpleDatePicker';
import { collection, addDoc, serverTimestamp } from '../../../firebase/firestore';
import { useAuth } from '../../../contexts/AuthContext';
import { db } from '../../../firebase/firebase';
import { shadows } from '../../../utils/styleUtils.js'; // Assurez-vous d'avoir un fichier de styles pour les ombres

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

export default function CreateProject() {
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
  
  const [showDatePicker, setShowDatePicker] = useState({
    start: false,
    end: false
  });
  
  const [loading, setLoading] = useState(false);
  const [teamMember, setTeamMember] = useState('');

  
  const { user } = useAuth();
  const router = useRouter();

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

  const handleCalendarDateSelect = (selectedDate, type) => {
    setDates(prev => ({ ...prev, [`${type}Date`]: selectedDate }));
    // Mettre à jour aussi l'input texte
    setDateInputs(prev => ({ 
      ...prev, 
      [`${type}Date`]: selectedDate.toISOString().split('T')[0] 
    }));
  };

  const handleDateChange = (event, selectedDate, type) => {
    setShowDatePicker(prev => ({ ...prev, [type]: false }));
    
    if (selectedDate) {
      setDates(prev => ({ ...prev, [`${type}Date`]: selectedDate }));
      // Mettre à jour aussi l'input texte
      setDateInputs(prev => ({ 
        ...prev, 
        [`${type}Date`]: selectedDate.toISOString().split('T')[0] 
      }));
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
    console.log('=== DEBUG CREATION PROJET ===');
    console.log('User:', user);
    console.log('User UID:', user?.uid);
    console.log('Form data:', formData);
    console.log('Dates:', dates);
    
    if (!user) {
      console.log('❌ Pas d\'utilisateur connecté');
      Alert.alert('Erreur', 'Vous devez être connecté pour créer un projet');
      return;
    }
    
    console.log('✅ Utilisateur connecté:', user.uid);
    
    if (!validateForm()) {
      console.log('❌ Validation du formulaire échouée');
      return;
    }
    
    console.log('✅ Formulaire validé');
    
    setLoading(true);
    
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
          createdAt: { timestampValue: new Date().toISOString() },
          updatedAt: { timestampValue: new Date().toISOString() }
        }
      };
      
      console.log('📝 Project data to save:', projectData);
      console.log('🔥 Attempting to save to Firestore via REST API...');
      
      const response = await fetch(
        'https://firestore.googleapis.com/v1/projects/camkit-dzp090/databases/(default)/documents/projects',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${await user.getIdToken()}`
          },
          body: JSON.stringify(projectData)
        }
      );
      
      if (response.ok) {
        const result = await response.json();
        console.log('✅ Project created with REST API:', result.name);
        
        Alert.alert(
          'Succès',
          'Projet créé avec succès!',
          [{ text: 'OK', onPress: () => {
            console.log('🔄 Navigating back to projects...');
            // Navigation multiple pour s'assurer d'arriver à la bonne page
            router.dismissAll();
            router.push('/(protected)/projects');
          }}]
        );
      } else {
        const error = await response.json();
        console.error('❌ REST API Error:', error);
        Alert.alert('Erreur', `Impossible de créer le projet: ${error.error?.message || 'Erreur inconnue'}`);
      }
      
    } catch (error) {
      console.error('❌ Erreur lors de la création:', error);
      Alert.alert('Erreur', `Impossible de créer le projet: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Nouveau Projet</Text>
          <Text style={styles.subtitle}>Créez un nouveau projet de production</Text>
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
                <TouchableOpacity
                  style={styles.calendarButton}
                  onPress={() => setShowDatePicker(prev => ({ ...prev, start: true }))}
                >
                  <Calendar size={20} color="#f97316" />
                </TouchableOpacity>
                <TextInput
                  style={styles.dateInput}
                  value={dateInputs.startDate}
                  onChangeText={(text) => handleDateInputChange(text, 'start')}
                  placeholder="YYYY-MM-DD"
                  maxLength={10}
                />
              </View>
              <Text style={styles.dateHint}>Tapez ou cliquez sur 📅</Text>
            </View>

            <View style={styles.dateGroup}>
              <Text style={styles.label}>Date de fin</Text>
              <View style={styles.dateInputContainer}>
                <TouchableOpacity
                  style={styles.calendarButton}
                  onPress={() => setShowDatePicker(prev => ({ ...prev, end: true }))}
                >
                  <Calendar size={20} color="#f97316" />
                </TouchableOpacity>
                <TextInput
                  style={styles.dateInput}
                  value={dateInputs.endDate}
                  onChangeText={(text) => handleDateInputChange(text, 'end')}
                  placeholder="YYYY-MM-DD"
                  maxLength={10}
                />
              </View>
              <Text style={styles.dateHint}>Tapez ou cliquez sur 📅</Text>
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
            disabled={loading}
          >
            <Save size={20} color="white" />
            <Text style={styles.saveButtonText}>
              {loading ? 'Création...' : 'Créer le projet'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Calendriers modaux */}
        <SimpleDatePicker
          visible={showDatePicker.start}
          onClose={() => setShowDatePicker(prev => ({ ...prev, start: false }))}
          onDateSelect={(date) => handleCalendarDateSelect(date, 'start')}
          initialDate={dates.startDate}
        />

        <SimpleDatePicker
          visible={showDatePicker.end}
          onClose={() => setShowDatePicker(prev => ({ ...prev, end: false }))}
          onDateSelect={(date) => handleCalendarDateSelect(date, 'end')}
          initialDate={dates.endDate}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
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
    ...shadows.small,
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
  },

  calendarButton: {
    padding: 12,
    borderRightWidth: 1,
    borderRightColor: '#d1d5db',
  },

  dateInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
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