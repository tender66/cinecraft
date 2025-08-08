// app/tools.jsx
import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { MapPin, Sun, Users, Zap, Moon, Eye, Calculator, Bookmark } from 'lucide-react-native';
import { shadows } from '../../utils/styleUtils';
import PageHeader from '../../components/PageHeader';

const ToolsScreen = () => {
  const router = useRouter();
  const [focale, setFocale] = useState('50');
  const [aperture, setAperture] = useState('2.8');
  const [distance, setDistance] = useState('3');

  const calculateDOF = () => {
    // Formule simplifiée (juste pour affichage de démo)
    return (parseFloat(distance) * parseFloat(aperture)) / parseFloat(focale);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header avec le nouveau composant PageHeader */}
      <PageHeader
        title="Outils Professionnels"
        subtitle="Calculateurs et assistants créatifs"
        backgroundColor="#059669"
        rightComponent={
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.bookmarkButton}>
              <Bookmark size={20} color="white" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.calculatorButton}>
              <Calculator size={20} color="white" />
            </TouchableOpacity>
          </View>
        }
        onProjectPress={() => {
          // Naviguer vers les outils spécifiques au projet
          router.push('/project/tools');
        }}
      />

      <View style={styles.content}>
        {/* Bloc 1 : DOF */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Profondeur de Champ</Text>

          <Text style={styles.label}>Distance Focale (mm)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={focale}
            onChangeText={setFocale}
          />

          <Text style={styles.label}>Ouverture (f/)</Text>
          <TextInput
            style={styles.input}
            keyboardType="decimal-pad"
            value={aperture}
            onChangeText={setAperture}
          />

          <Text style={styles.label}>Distance Sujet (m)</Text>
          <TextInput
            style={styles.input}
            keyboardType="decimal-pad"
            value={distance}
            onChangeText={setDistance}
          />

          <View style={styles.resultBox}>
            <Text style={styles.resultLabel}>Profondeur estimée :</Text>
            <Text style={styles.resultValue}>{calculateDOF().toFixed(2)} m</Text>
          </View>
        </View>

        {/* Bloc 2 : Plan tournage */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Planificateur de Tournage</Text>
          <View style={styles.rowItem}>
            <MapPin size={20} color="#ef4444" />
            <Text style={styles.rowText}>Lieu : Parc Mont-Royal</Text>
          </View>
          <View style={styles.rowItem}>
            <Sun size={20} color="#facc15" />
            <Text style={styles.rowText}>Heure dorée : 19:00</Text>
          </View>
          <View style={styles.rowItem}>
            <Users size={20} color="#3b82f6" />
            <Text style={styles.rowText}>Équipe : 4 personnes</Text>
          </View>
        </View>

        {/* Bloc 3 : Conditions météo */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Conditions météo & lumière</Text>
          <View style={styles.rowWrap}>
            <View style={styles.weatherItem}>
              <Sun size={28} color="#facc15" />
              <Text style={styles.weatherLabel}>Ensoleillé</Text>
              <Text style={styles.weatherValue}>22°C</Text>
            </View>
            <View style={styles.weatherItem}>
              <Zap size={28} color="#f97316" />
              <Text style={styles.weatherLabel}>UV Index</Text>
              <Text style={styles.weatherValue}>Modéré (5)</Text>
            </View>
            <View style={styles.weatherItem}>
              <Moon size={28} color="#a78bfa" />
              <Text style={styles.weatherLabel}>Coucher</Text>
              <Text style={styles.weatherValue}>19:45</Text>
            </View>
            <View style={styles.weatherItem}>
              <Eye size={28} color="#10b981" />
              <Text style={styles.weatherLabel}>Visibilité</Text>
              <Text style={styles.weatherValue}>Excellente</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default ToolsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  
  // Wrapper pour le contenu avec padding
  content: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: 20,
  },
  
  // Nouveaux styles pour les actions du header
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  bookmarkButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 20,
  },
  calculatorButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 20,
  },
  
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    ...shadows.medium,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#f3f4f6',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  resultBox: {
    backgroundColor: '#ecfdf5',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1fae5',
  },
  resultLabel: {
    fontSize: 14,
    color: '#065f46',
    marginBottom: 4,
  },
  resultValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#059669',
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    paddingVertical: 4,
  },
  rowText: {
    marginLeft: 8,
    color: '#374151',
    fontSize: 15,
    fontWeight: '500',
  },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  weatherItem: {
    alignItems: 'center',
    width: '48%',
    paddingVertical: 16,
    marginBottom: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  weatherLabel: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 8,
    marginBottom: 2,
  },
  weatherValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1e293b',
  },
});