// components/CallSheetEditor.jsx
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, Modal } from 'react-native';
import { 
  Plus, Trash2, Edit3, Save, X, Clock, MapPin, Users, Calendar,
  Sun, CloudRain, Wind, Droplets, Phone
} from 'lucide-react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

// Composant pour éditer les informations de base
const BasicInfoEditor = ({ basicInfo, onChange }) => {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  return (
    <View style={styles.editorSection}>
      <Text style={styles.editorTitle}>Informations de Base</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Titre du Projet</Text>
        <TextInput
          style={styles.textInput}
          value={basicInfo.projectTitle}
          onChangeText={(text) => onChange('projectTitle', text)}
          placeholder="Nom du projet"
        />
      </View>

      <View style={styles.inputRow}>
        <View style={styles.inputHalf}>
          <Text style={styles.inputLabel}>Jour de Tournage</Text>
          <TextInput
            style={styles.textInput}
            value={basicInfo.shootingDay?.toString()}
            onChangeText={(text) => onChange('shootingDay', parseInt(text) || 1)}
            keyboardType="numeric"
            placeholder="1"
          />
        </View>
        
        <View style={styles.inputHalf}>
          <Text style={styles.inputLabel}>Total Jours</Text>
          <TextInput
            style={styles.textInput}
            value={basicInfo.totalDays?.toString()}
            onChangeText={(text) => onChange('totalDays', parseInt(text) || 1)}
            keyboardType="numeric"
            placeholder="25"
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Date</Text>
        <TouchableOpacity 
          style={styles.dateButton}
          onPress={() => setShowDatePicker(true)}
        >
          <Calendar size={16} color="#6b7280" />
          <Text style={styles.dateText}>
            {new Date(basicInfo.date).toLocaleDateString('fr-CA')}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.inputRow}>
        <View style={styles.inputHalf}>
          <Text style={styles.inputLabel}>Crew Call</Text>
          <TouchableOpacity 
            style={styles.timeButton}
            onPress={() => setShowTimePicker(true)}
          >
            <Clock size={16} color="#6b7280" />
            <Text style={styles.timeText}>{basicInfo.crewCall}</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.inputHalf}>
          <Text style={styles.inputLabel}>Version Script</Text>
          <TextInput
            style={styles.textInput}
            value={basicInfo.scriptVersion}
            onChangeText={(text) => onChange('scriptVersion', text)}
            placeholder="v1.0"
          />
        </View>
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={new Date(basicInfo.date)}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) {
              onChange('date', selectedDate.toISOString().split('T')[0]);
            }
          }}
        />
      )}

      {showTimePicker && (
        <DateTimePicker
          value={new Date(`2000-01-01T${basicInfo.crewCall}:00`)}
          mode="time"
          display="default"
          onChange={(event, selectedTime) => {
            setShowTimePicker(false);
            if (selectedTime) {
              const hours = selectedTime.getHours().toString().padStart(2, '0');
              const minutes = selectedTime.getMinutes().toString().padStart(2, '0');
              onChange('crewCall', `${hours}:${minutes}`);
            }
          }}
        />
      )}
    </View>
  );
};

// Composant pour éditer les lieux
const LocationsEditor = ({ locations, onChange }) => {
  const updateLocation = (locationKey, field, value) => {
    onChange(locationKey, {
      ...locations[locationKey],
      [field]: value
    });
  };

  const locationTitles = {
    productionOffice: 'Bureau Production',
    nearestHospital: 'Hôpital le Plus Proche',
    crewParking: 'Parking Équipe',
    basecamp: 'Basecamp'
  };

  return (
    <View style={styles.editorSection}>
      <Text style={styles.editorTitle}>Lieux & Contacts</Text>
      
      {Object.entries(locations).map(([key, location]) => (
        <View key={key} style={styles.locationEditor}>
          <Text style={styles.locationTitle}>{locationTitles[key]}</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Nom</Text>
            <TextInput
              style={styles.textInput}
              value={location.name}
              onChangeText={(text) => updateLocation(key, 'name', text)}
              placeholder="Nom du lieu"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Adresse</Text>
            <TextInput
              style={[styles.textInput, styles.multilineInput]}
              value={location.address}
              onChangeText={(text) => updateLocation(key, 'address', text)}
              placeholder="Adresse complète"
              multiline
              numberOfLines={2}
            />
          </View>
          
          <View style={styles.inputRow}>
            <View style={styles.inputHalf}>
              <Text style={styles.inputLabel}>Téléphone</Text>
              <TextInput
                style={styles.textInput}
                value={location.phone}
                onChangeText={(text) => updateLocation(key, 'phone', text)}
                placeholder="(555) 123-4567"
                keyboardType="phone-pad"
              />
            </View>
            
            <View style={styles.inputHalf}>
              <Text style={styles.inputLabel}>Instructions</Text>
              <TextInput
                style={styles.textInput}
                value={location.instructions}
                onChangeText={(text) => updateLocation(key, 'instructions', text)}
                placeholder="Instructions spéciales"
              />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
};

// Composant pour éditer une scène
const SceneEditor = ({ scene, onUpdate, onDelete }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.sceneEditor}>
      <View style={styles.sceneHeader}>
        <TouchableOpacity 
          style={styles.sceneToggle}
          onPress={() => setExpanded(!expanded)}
        >
          <Text style={styles.sceneNumber}>{scene.number || 'Nouvelle scène'}</Text>
          <Text style={styles.expandIcon}>{expanded ? '−' : '+'}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
          <Trash2 size={16} color="#ef4444" />
        </TouchableOpacity>
      </View>

      {expanded && (
        <View style={styles.sceneContent}>
          <View style={styles.inputRow}>
            <View style={styles.inputThird}>
              <Text style={styles.inputLabel}>Numéro</Text>
              <TextInput
                style={styles.textInput}
                value={scene.number}
                onChangeText={(text) => onUpdate({ ...scene, number: text })}
                placeholder="11a"
              />
            </View>
            
            <View style={styles.inputThird}>
              <Text style={styles.inputLabel}>Type</Text>
              <TextInput
                style={styles.textInput}
                value={scene.type}
                onChangeText={(text) => onUpdate({ ...scene, type: text })}
                placeholder="INT/EXT"
              />
            </View>
            
            <View style={styles.inputThird}>
              <Text style={styles.inputLabel}>Pages</Text>
              <TextInput
                style={styles.textInput}
                value={scene.pages}
                onChangeText={(text) => onUpdate({ ...scene, pages: text })}
                placeholder="1/8"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Description</Text>
            <TextInput
              style={[styles.textInput, styles.multilineInput]}
              value={scene.description}
              onChangeText={(text) => onUpdate({ ...scene, description: text })}
              placeholder="Description de la scène"
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.inputRow}>
            <View style={styles.inputHalf}>
              <Text style={styles.inputLabel}>Lieu</Text>
              <TextInput
                style={styles.textInput}
                value={scene.location}
                onChangeText={(text) => onUpdate({ ...scene, location: text })}
                placeholder="Lieu de tournage"
              />
            </View>
            
            <View style={styles.inputHalf}>
              <Text style={styles.inputLabel}>Horaire</Text>
              <TextInput
                style={styles.textInput}
                value={scene.timeRange}
                onChangeText={(text) => onUpdate({ ...scene, timeRange: text })}
                placeholder="08:30-12:00"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Cast (séparé par virgules)</Text>
            <TextInput
              style={styles.textInput}
              value={scene.cast?.join(', ')}
              onChangeText={(text) => onUpdate({ 
                ...scene, 
                cast: text.split(',').map(c => c.trim()).filter(c => c) 
              })}
              placeholder="1, 2, 3, 4"
            />
          </View>
        </View>
      )}
    </View>
  );
};

// Composant pour éditer le planning
const ScheduleEditor = ({ schedule, onChange }) => {
  const addScene = () => {
    const newScene = {
      number: '',
      type: 'INT',
      description: '',
      location: '',
      timeRange: '',
      cast: [],
      pages: '1'
    };
    onChange([...schedule, newScene]);
  };

  const updateScene = (index, updatedScene) => {
    const newSchedule = [...schedule];
    newSchedule[index] = updatedScene;
    onChange(newSchedule);
  };

  const deleteScene = (index) => {
    const newSchedule = schedule.filter((_, i) => i !== index);
    onChange(newSchedule);
  };

  return (
    <View style={styles.editorSection}>
      <View style={styles.sectionHeader}>
        <Text style={styles.editorTitle}>Planning du Jour</Text>
        <TouchableOpacity onPress={addScene} style={styles.addButton}>
          <Plus size={16} color="white" />
          <Text style={styles.addButtonText}>Ajouter</Text>
        </TouchableOpacity>
      </View>

      {schedule.map((scene, index) => (
        <SceneEditor
          key={index}
          scene={scene}
          onUpdate={(updatedScene) => updateScene(index, updatedScene)}
          onDelete={() => deleteScene(index)}
        />
      ))}
    </View>
  );
};

// Composant pour éditer un acteur
const CastMemberEditor = ({ actor, onUpdate, onDelete }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.castEditor}>
      <View style={styles.castHeader}>
        <TouchableOpacity 
          style={styles.castToggle}
          onPress={() => setExpanded(!expanded)}
        >
          <Text style={styles.castName}>{actor.name || 'Nouvel acteur'}</Text>
          <Text style={styles.expandIcon}>{expanded ? '−' : '+'}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
          <Trash2 size={16} color="#ef4444" />
        </TouchableOpacity>
      </View>

      {expanded && (
        <View style={styles.castContent}>
          <View style={styles.inputRow}>
            <View style={styles.inputHalf}>
              <Text style={styles.inputLabel}>Nom</Text>
              <TextInput
                style={styles.textInput}
                value={actor.name}
                onChangeText={(text) => onUpdate({ ...actor, name: text })}
                placeholder="Nom de l'acteur"
              />
            </View>
            
            <View style={styles.inputHalf}>
              <Text style={styles.inputLabel}>Personnage</Text>
              <TextInput
                style={styles.textInput}
                value={actor.character}
                onChangeText={(text) => onUpdate({ ...actor, character: text })}
                placeholder="Nom du personnage"
              />
            </View>
          </View>

          <View style={styles.inputRow}>
            <View style={styles.inputQuarter}>
              <Text style={styles.inputLabel}>ID</Text>
              <TextInput
                style={styles.textInput}
                value={actor.id?.toString()}
                onChangeText={(text) => onUpdate({ ...actor, id: parseInt(text) || 1 })}
                keyboardType="numeric"
                placeholder="1"
              />
            </View>
            
            <View style={styles.inputQuarter}>
              <Text style={styles.inputLabel}>Statut</Text>
              <TextInput
                style={styles.textInput}
                value={actor.status}
                onChangeText={(text) => onUpdate({ ...actor, status: text })}
                placeholder="W/SW"
              />
            </View>
            
            <View style={styles.inputQuarter}>
              <Text style={styles.inputLabel}>Pickup</Text>
              <TextInput
                style={styles.textInput}
                value={actor.pickup}
                onChangeText={(text) => onUpdate({ ...actor, pickup: text })}
                placeholder="09:30"
              />
            </View>
            
            <View style={styles.inputQuarter}>
              <Text style={styles.inputLabel}>Call</Text>
              <TextInput
                style={styles.textInput}
                value={actor.call}
                onChangeText={(text) => onUpdate({ ...actor, call: text })}
                placeholder="10:00"
              />
            </View>
          </View>

          <View style={styles.inputRow}>
            <View style={styles.inputHalf}>
              <Text style={styles.inputLabel}>Ready</Text>
              <TextInput
                style={styles.textInput}
                value={actor.ready}
                onChangeText={(text) => onUpdate({ ...actor, ready: text })}
                placeholder="10:30"
              />
            </View>
            
            <View style={styles.inputHalf}>
              <Text style={styles.inputLabel}>Wrap</Text>
              <TextInput
                style={styles.textInput}
                value={actor.wrap}
                onChangeText={(text) => onUpdate({ ...actor, wrap: text })}
                placeholder="17:00"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Notes</Text>
            <TextInput
              style={[styles.textInput, styles.multilineInput]}
              value={actor.notes}
              onChangeText={(text) => onUpdate({ ...actor, notes: text })}
              placeholder="Notes spéciales"
              multiline
              numberOfLines={2}
            />
          </View>
        </View>
      )}
    </View>
  );
};

// Composant pour éditer la distribution
const CastEditor = ({ cast, onChange }) => {
  const addCastMember = () => {
    const newMember = {
      id: cast.length + 1,
      name: '',
      character: '',
      status: 'W',
      pickup: '',
      call: '',
      ready: '',
      wrap: '',
      notes: ''
    };
    onChange([...cast, newMember]);
  };

  const updateCastMember = (index, updatedMember) => {
    const newCast = [...cast];
    newCast[index] = updatedMember;
    onChange(newCast);
  };

  const deleteCastMember = (index) => {
    const newCast = cast.filter((_, i) => i !== index);
    onChange(newCast);
  };

  return (
    <View style={styles.editorSection}>
      <View style={styles.sectionHeader}>
        <Text style={styles.editorTitle}>Distribution</Text>
        <TouchableOpacity onPress={addCastMember} style={styles.addButton}>
          <Plus size={16} color="white" />
          <Text style={styles.addButtonText}>Ajouter</Text>
        </TouchableOpacity>
      </View>

      {cast.map((actor, index) => (
        <CastMemberEditor
          key={index}
          actor={actor}
          onUpdate={(updatedActor) => updateCastMember(index, updatedActor)}
          onDelete={() => deleteCastMember(index)}
        />
      ))}
    </View>
  );
};

// Composant principal de l'éditeur
export default function CallSheetEditor({ callSheetData, onSave, onCancel }) {
  const [data, setData] = useState(callSheetData);
  const [saving, setSaving] = useState(false);

  const updateBasicInfo = (field, value) => {
    setData(prev => ({
      ...prev,
      basicInfo: {
        ...prev.basicInfo,
        [field]: value
      }
    }));
  };

  const updateLocations = (locationKey, locationData) => {
    setData(prev => ({
      ...prev,
      locations: {
        ...prev.locations,
        [locationKey]: locationData
      }
    }));
  };

  const updateSchedule = (newSchedule) => {
    setData(prev => ({
      ...prev,
      schedule: newSchedule
    }));
  };

  const updateCast = (newCast) => {
    setData(prev => ({
      ...prev,
      cast: newCast
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(data);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de sauvegarder les modifications');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={true} animationType="slide" presentationStyle="fullScreen">
      <View style={styles.editorContainer}>
        <View style={styles.editorHeader}>
          <TouchableOpacity onPress={onCancel} style={styles.cancelButton}>
            <X size={20} color="#6b7280" />
            <Text style={styles.cancelText}>Annuler</Text>
          </TouchableOpacity>
          
          <Text style={styles.editorHeaderTitle}>Éditer Call Sheet</Text>
          
          <TouchableOpacity 
            onPress={handleSave} 
            style={[styles.saveButton, saving && styles.savingButton]}
            disabled={saving}
          >
            <Save size={20} color="white" />
            <Text style={styles.saveText}>{saving ? 'Sauvegarde...' : 'Sauvegarder'}</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.editorContent}>
          <BasicInfoEditor 
            basicInfo={data.basicInfo} 
            onChange={updateBasicInfo} 
          />
          
          <LocationsEditor 
            locations={data.locations} 
            onChange={updateLocations} 
          />
          
          <ScheduleEditor 
            schedule={data.schedule} 
            onChange={updateSchedule} 
          />
          
          <CastEditor 
            cast={data.cast} 
            onChange={updateCast} 
          />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  editorContainer: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  
  editorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingTop: 50,
  },
  
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  
  cancelText: {
    color: '#6b7280',
    fontSize: 16,
  },
  
  editorHeaderTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
  },
  
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#3b82f6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  
  savingButton: {
    backgroundColor: '#9ca3af',
  },
  
  saveText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  
  editorContent: {
    flex: 1,
  },
  
  editorSection: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  
  editorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 16,
  },
  
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#3b82f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  
  addButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  
  inputGroup: {
    marginBottom: 16,
  },
  
  inputRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  
  inputHalf: {
    flex: 1,
  },
  
  inputThird: {
    flex: 1,
  },
  
  inputQuarter: {
    flex: 1,
  },
  
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 6,
  },
  
  textInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: 'white',
  },
  
  multilineInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    backgroundColor: 'white',
  },
  
  dateText: {
    fontSize: 14,
    color: '#374151',
  },
  
  timeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    backgroundColor: 'white',
  },
  
  timeText: {
    fontSize: 14,
    color: '#374151',
  },
  
  locationEditor: {
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  
  locationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  
  sceneEditor: {
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    backgroundColor: '#f9fafb',
  },
  
  sceneHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f3f4f6',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  
  sceneToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  
  sceneNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  
  expandIcon: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6b7280',
  },
  
  deleteButton: {
    padding: 4,
  },
  
  sceneContent: {
    padding: 16,
    backgroundColor: 'white',
  },
  
  castEditor: {
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    backgroundColor: '#f9fafb',
  },
  
  castHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f3f4f6',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  
  castToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  
  castName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  
  castContent: {
    padding: 16,
    backgroundColor: 'white',
  },
});