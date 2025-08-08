// app/dashboard.jsx
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Film, Clock, Sun, Settings, Bell } from 'lucide-react-native';
import PageHeader from '../../components/PageHeader';

const DashboardScreen = () => {
  const [recordingTime, setRecordingTime] = useState(0);
  const [projects, setProjects] = useState([
    { id: 1, name: 'Court Métrage - "Lumière"', status: 'En cours', progress: 65, lastUpdate: '2025-07-10' },
    { id: 2, name: 'Documentaire Nature', status: 'Planification', progress: 20, lastUpdate: '2025-07-09' },
    { id: 3, name: 'Clip Musical', status: 'Terminé', progress: 100, lastUpdate: '2025-07-08' }
  ]);

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const goldenHour = {
    morning: '06:30 - 07:30',
    evening: '18:45 - 19:45'
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header avec le nouveau composant PageHeader */}
      <PageHeader
        title="Bienvenue, Réalisateur"
        subtitle="Votre studio créatif mobile vous attend"
        gradientColors={['#9333ea', '#7c3aed']}
        rightComponent={
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.notificationButton}>
              <Bell size={20} color="white" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.settingsButton}>
              <Settings size={20} color="white" />
            </TouchableOpacity>
          </View>
        }
      />

      <View style={styles.content}>
        <View style={styles.grid}>
          <View style={styles.infoCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Projets Actifs</Text>
              <Film size={20} color="#9333ea" />
            </View>
            <Text style={styles.cardNumber}>
              {projects.filter(p => p.status === 'En cours').length}
            </Text>
            <Text style={styles.cardCaption}>En production</Text>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Temps d'Enregistrement</Text>
              <Clock size={20} color="#2563eb" />
            </View>
            <Text style={[styles.cardNumber, { color: '#2563eb' }]}>
              {formatTime(recordingTime)}
            </Text>
            <Text style={styles.cardCaption}>Session actuelle</Text>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Heure Dorée</Text>
              <Sun size={20} color="#eab308" />
            </View>
            <Text style={[styles.cardSubtitle, { color: '#eab308' }]}>{goldenHour.morning}</Text>
            <Text style={[styles.cardSubtitle, { color: '#f97316' }]}>{goldenHour.evening}</Text>
          </View>
        </View>

        <View style={styles.recentProjects}>
          <Text style={styles.cardTitle}>Projets Récents</Text>
          {projects.map(project => (
            <View key={project.id} style={styles.projectItem}>
              <View style={{ flex: 1 }}>
                <Text style={styles.projectTitle}>{project.name}</Text>
                <Text style={styles.projectInfo}>{project.status} • {project.lastUpdate}</Text>
              </View>
              <View style={styles.progressBarBackground}>
                <View style={[styles.progressBarFill, { width: `${project.progress}%` }]} />
              </View>
              <Text style={styles.projectPercent}>{project.progress}%</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

export default DashboardScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
    // ✅ SUPPRIMÉ : padding: 16, - Ceci causait le double espacement
    // ✅ SUPPRIMÉ : paddingTop: 0,
  },
  
  // ✅ AJOUTÉ : Wrapper pour le contenu avec padding
  content: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: 20,
  },
  
  // Styles pour les actions du header
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  notificationButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 20,
  },
  settingsButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 20,
  },
  
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  infoCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  cardTitle: {
    fontWeight: '600',
    color: '#1f2937',
    fontSize: 16,
  },
  cardNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#9333ea',
    marginBottom: 4,
  },
  cardCaption: {
    color: '#6b7280',
    fontSize: 12,
  },
  cardSubtitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
  },
  recentProjects: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  projectItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  projectTitle: {
    fontWeight: '500',
    color: '#1f2937',
    fontSize: 14,
  },
  projectInfo: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  progressBarBackground: {
    height: 8,
    width: 60,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    marginHorizontal: 8,
  },
  progressBarFill: {
    height: 8,
    backgroundColor: '#9333ea',
    borderRadius: 4,
  },
  projectPercent: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
});