// app/shotlist.jsx
import React from 'react';
import { ScrollView, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Filter, Download, Camera, FileText } from 'lucide-react-native';
import { shadows } from '../../utils/styleUtils';
import PageHeader from '../../components/PageHeader';

const shotsData = [
  {
    id: '1',
    scene: 'Scène 1',
    shot: 'Plan 1',
    description: "Plan d'ensemble du parc",
    type: 'WS',
    movement: 'Statique',
    lens: '24mm',
    notes: 'Heure dorée',
    priority: 'Haute',
    completed: false,
  },
  {
    id: '2',
    scene: 'Scène 1',
    shot: 'Plan 2',
    description: 'Gros plan personnage',
    type: 'CU',
    movement: 'Travelling',
    lens: '85mm',
    notes: 'Focus pull',
    priority: 'Haute',
    completed: true,
  },
  {
    id: '3',
    scene: 'Scène 2',
    shot: 'Plan 1',
    description: 'Plan moyen dialogue',
    type: 'MS',
    movement: 'Panoramique',
    lens: '50mm',
    notes: 'Deux caméras',
    priority: 'Moyenne',
    completed: false,
  },
];

export default function ShotList() {
  const router = useRouter();
  
  const renderShotItem = (item) => (
    <View key={item.id} style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.scene}>{item.scene}</Text>
        <Text style={[styles.priority, item.priority === 'Haute' && styles.highPriority]}>
          {item.priority}
        </Text>
      </View>
      <Text style={styles.shot}>{item.shot} — {item.type} — {item.movement}</Text>
      <Text style={styles.description}>{item.description}</Text>
      <View style={styles.footerRow}>
        <Text style={styles.lens}>Objectif: {item.lens}</Text>
        <Text style={styles.notes}>{item.notes}</Text>
      </View>
      <Text style={[styles.status, item.completed ? styles.completed : styles.pending]}>
        {item.completed ? 'Terminé' : 'À faire'}
      </Text>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Header avec le nouveau composant PageHeader */}
      <PageHeader
        title="Shot List"
        subtitle="Planification des plans pour votre projet"
        backgroundColor="#6366f1"
        rightComponent={
          <View style={styles.headerActions}>
            <TouchableOpacity 
              style={styles.filterButton}
              onPress={() => {
                // Action pour filtrer les plans
                console.log('Filter shots');
              }}
            >
              <Filter size={20} color="white" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.exportButton}
              onPress={() => {
                // Action pour exporter la shot list
                console.log('Export shot list');
              }}
            >
              <Download size={20} color="white" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => {
                // Navigation vers la création d'un nouveau plan
                router.push('/shotlist/create');
              }}
            >
              <Plus size={20} color="white" />
              <Text style={styles.addButtonText}>Plan</Text>
            </TouchableOpacity>
          </View>
        }
        onProjectPress={() => {
          // Naviguer vers la shot list spécifique au projet
          router.push('/project/shotlist');
        }}
      >
        {/* Statistiques rapides dans le header */}
        <View style={styles.quickStats}>
          <View style={styles.statItem}>
            <Camera size={16} color="white" />
            <Text style={styles.statText}>
              {shotsData.length} plans
            </Text>
          </View>
          <View style={styles.statItem}>
            <FileText size={16} color="white" />
            <Text style={styles.statText}>
              {shotsData.filter(shot => shot.completed).length} terminés
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.progressText}>
              Progression: {Math.round((shotsData.filter(shot => shot.completed).length / shotsData.length) * 100)}%
            </Text>
          </View>
        </View>
      </PageHeader>
      
      {/* Liste des plans rendue manuellement */}
      <View style={styles.shotsList}>
        {shotsData.map(renderShotItem)}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  
  // Nouveaux styles pour la liste des plans
  shotsList: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: 20,
  },
  
  // Styles pour les actions du header
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  filterButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 20,
  },
  exportButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 20,
  },
  addButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: 'white',
    fontWeight: '600',
    marginLeft: 4,
    fontSize: 14,
  },
  
  // Styles pour les statistiques rapides
  quickStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    color: 'white',
    fontSize: 14,
    opacity: 0.9,
  },
  progressText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.9,
  },
  
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    ...shadows.medium,
    elevation: 5,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  scene: {
    fontWeight: '700',
    fontSize: 18,
    color: '#374151',
  },
  priority: {
    fontWeight: '600',
    fontSize: 14,
    color: '#6B7280',
  },
  highPriority: {
    color: '#DC2626',
  },
  shot: {
    fontWeight: '600',
    fontSize: 16,
    color: '#111827',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
    lineHeight: 20,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  lens: {
    fontSize: 13,
    color: '#4B5563',
    fontWeight: '500',
  },
  notes: {
    fontSize: 13,
    fontStyle: 'italic',
    color: '#6B7280',
  },
  status: {
    alignSelf: 'flex-start',
    fontWeight: '600',
    fontSize: 12,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  completed: {
    backgroundColor: '#D1FAE5',
    color: '#065F46',
  },
  pending: {
    backgroundColor: '#FEF3C7',
    color: '#92400E',
  },
});