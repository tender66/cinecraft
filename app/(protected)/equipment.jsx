// app/equipment.jsx
import React from 'react';
import { ScrollView, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { 
  Plus, 
  Search, 
  Package, 
  Camera, 
  Mic, 
  Lightbulb, 
  Settings,
  CheckCircle,
  AlertCircle
} from 'lucide-react-native';
import { shadows } from '../../utils/styleUtils';
import PageHeader from '../../components/PageHeader';

const equipmentList = [
  {
    category: 'Caméras',
    icon: <Camera size={20} color="#facc15" />,
    items: [
      { name: 'Sony FX6', status: 'available' },
      { name: 'Canon C70', status: 'rented' },
      { name: 'Blackmagic Pocket 6K Pro', status: 'available' }
    ]
  },
  {
    category: 'Objectifs',
    icon: <Settings size={20} color="#facc15" />,
    items: [
      { name: 'Sigma 18-35mm f/1.8', status: 'available' },
      { name: 'Canon RF 50mm f/1.2', status: 'available' },
      { name: 'Rokinon Cine DS Kit', status: 'maintenance' }
    ]
  },
  {
    category: 'Audio',
    icon: <Mic size={20} color="#facc15" />,
    items: [
      { name: 'Zoom F6', status: 'available' },
      { name: 'Rode NTG3', status: 'rented' },
      { name: 'Sennheiser G4 Lavalier', status: 'available' }
    ]
  },
  {
    category: 'Éclairage',
    icon: <Lightbulb size={20} color="#facc15" />,
    items: [
      { name: 'Aputure 120D II', status: 'available' },
      { name: 'Nanlite PavoTube 30C', status: 'available' },
      { name: 'Godox SL60W', status: 'rented' }
    ]
  },
  {
    category: 'Accessoires',
    icon: <Package size={20} color="#facc15" />,
    items: [
      { name: 'Trépied Sachtler', status: 'available' },
      { name: 'Moniteur SmallHD', status: 'available' },
      { name: 'Follow Focus Tilta', status: 'maintenance' },
      { name: 'Matte Box', status: 'available' }
    ]
  }
];

export default function EquipmentScreen() {
  const router = useRouter();

  const getStatusIcon = (status) => {
    switch (status) {
      case 'available':
        return <CheckCircle size={16} color="#10b981" />;
      case 'rented':
        return <AlertCircle size={16} color="#f59e0b" />;
      case 'maintenance':
        return <AlertCircle size={16} color="#ef4444" />;
      default:
        return <CheckCircle size={16} color="#10b981" />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'available':
        return 'Disponible';
      case 'rented':
        return 'Loué';
      case 'maintenance':
        return 'Maintenance';
      default:
        return 'Disponible';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'available':
        return '#10b981';
      case 'rented':
        return '#f59e0b';
      case 'maintenance':
        return '#ef4444';
      default:
        return '#10b981';
    }
  };

  const getTotalEquipment = () => {
    return equipmentList.reduce((total, category) => total + category.items.length, 0);
  };

  const getAvailableEquipment = () => {
    return equipmentList.reduce((total, category) => 
      total + category.items.filter(item => item.status === 'available').length, 0);
  };

  const renderCategoryItem = (category) => (
    <View key={category.category} style={styles.categoryBox}>
      <View style={styles.categoryHeader}>
        {category.icon}
        <Text style={styles.categoryTitle}>{category.category}</Text>
        <Text style={styles.itemCount}>
          {category.items.filter(item => item.status === 'available').length}/{category.items.length}
        </Text>
      </View>
      
      {category.items.map((item, index) => (
        <View key={index} style={styles.equipmentItem}>
          <Text style={styles.itemText}>• {item.name}</Text>
          <View style={styles.statusContainer}>
            {getStatusIcon(item.status)}
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {getStatusText(item.status)}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Header avec le nouveau composant PageHeader */}
      <PageHeader
        title="Équipement"
        subtitle="Gérez votre inventaire technique"
        backgroundColor="#facc15"
        textColor="#1f2937"
        rightComponent={
          <View style={styles.headerActions}>
            <TouchableOpacity 
              style={styles.searchButton}
              onPress={() => {
                // Action pour rechercher dans l'équipement
                console.log('Search equipment');
              }}
            >
              <Search size={20} color="#1f2937" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => {
                // Navigation vers l'ajout d'équipement
                router.push('/equipment/add');
              }}
            >
              <Plus size={20} color="#1f2937" />
              <Text style={styles.addButtonText}>Ajouter</Text>
            </TouchableOpacity>
          </View>
        }
        onProjectPress={() => {
          // Naviguer vers l'équipement du projet
          router.push('/project/equipment');
        }}
      >
        {/* Statistiques rapides dans le header */}
        <View style={styles.quickStats}>
          <View style={styles.statItem}>
            <Package size={16} color="#1f2937" />
            <Text style={styles.statText}>
              {getTotalEquipment()} équipements
            </Text>
          </View>
          <View style={styles.statItem}>
            <CheckCircle size={16} color="#1f2937" />
            <Text style={styles.statText}>
              {getAvailableEquipment()} disponibles
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.availabilityText}>
              Taux: {Math.round((getAvailableEquipment() / getTotalEquipment()) * 100)}%
            </Text>
          </View>
        </View>
      </PageHeader>

      {/* Liste des catégories d'équipement */}
      <View style={styles.equipmentList}>
        {equipmentList.map(renderCategoryItem)}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  
  // Styles pour les actions du header
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchButton: {
    backgroundColor: 'rgba(31, 41, 55, 0.1)',
    padding: 8,
    borderRadius: 20,
  },
  addButton: {
    backgroundColor: 'rgba(31, 41, 55, 0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: '#1f2937',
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
    color: '#1f2937',
    fontSize: 14,
    opacity: 0.8,
    fontWeight: '500',
  },
  availabilityText: {
    color: '#1f2937',
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.8,
  },
  
  // Liste des équipements
  equipmentList: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: 20,
  },
  
  categoryBox: {
    marginBottom: 20,
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    ...shadows.medium,
    elevation: 3,
  },
  
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  
  categoryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginLeft: 8,
    flex: 1,
  },
  
  itemCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  
  equipmentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    paddingLeft: 8,
  },
  
  itemText: {
    fontSize: 15,
    color: '#374151',
    flex: 1,
  },
  
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f9fafb',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
});