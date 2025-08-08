// components/CallSheetNavigator.jsx - Navigation et recherche
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput, ScrollView, Modal } from 'react-native';
import { Calendar, Search, Filter, Plus, ChevronDown, Clock, Eye, Edit3 } from 'lucide-react-native';

const CallSheetNavigator = ({ 
  callSheets = [], 
  selectedDate, 
  onDateSelect, 
  onCreateNew, 
  canEdit = false 
}) => {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'draft', 'published'
  const [sortBy, setSortBy] = useState('date'); // 'date', 'status', 'title'

  // Filtrer et trier les call sheets
  const getFilteredCallSheets = () => {
    let filtered = callSheets;

    // Filtre par recherche
    if (searchQuery) {
      filtered = filtered.filter(cs => 
        cs.basicInfo?.projectTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cs.basicInfo?.date?.includes(searchQuery) ||
        cs.status?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filtre par statut
    if (filterStatus !== 'all') {
      filtered = filtered.filter(cs => cs.status === filterStatus);
    }

    // Tri
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.basicInfo?.date || 0) - new Date(a.basicInfo?.date || 0);
        case 'status':
          return a.status.localeCompare(b.status);
        case 'title':
          return (a.basicInfo?.projectTitle || '').localeCompare(b.basicInfo?.projectTitle || '');
        default:
          return 0;
      }
    });

    return filtered;
  };

  const filteredCallSheets = getFilteredCallSheets();

  // Générer les dates des 30 derniers et prochains jours
  const generateDateOptions = () => {
    const dates = [];
    const today = new Date();
    
    // 30 jours précédents
    for (let i = 30; i >= 1; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      dates.push(date.toISOString().split('T')[0]);
    }
    
    // Aujourd'hui
    dates.push(today.toISOString().split('T')[0]);
    
    // 30 jours suivants
    for (let i = 1; i <= 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }
    
    return dates;
  };

  const dateOptions = generateDateOptions();
  const today = new Date().toISOString().split('T')[0];

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const isToday = dateString === today;
    const dayName = date.toLocaleDateString('fr-CA', { weekday: 'short' });
    const dayMonth = date.toLocaleDateString('fr-CA', { day: 'numeric', month: 'short' });
    
    return {
      dayName: isToday ? 'Aujourd\'hui' : dayName,
      dayMonth,
      isToday,
      isPast: dateString < today,
      isFuture: dateString > today
    };
  };

  const getCallSheetForDate = (date) => {
    return callSheets.find(cs => cs.basicInfo?.date === date);
  };

  return (
    <View style={styles.container}>
      {/* Barre de recherche et filtres */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Search size={20} color="#6b7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher une call sheet..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => {/* Toggle filter options */}}
        >
          <Filter size={20} color="#6b7280" />
        </TouchableOpacity>
      </View>

      {/* Filtres rapides */}
      <View style={styles.quickFilters}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity 
            style={[styles.quickFilter, filterStatus === 'all' && styles.activeFilter]}
            onPress={() => setFilterStatus('all')}
          >
            <Text style={[styles.quickFilterText, filterStatus === 'all' && styles.activeFilterText]}>
              Toutes ({callSheets.length})
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.quickFilter, filterStatus === 'published' && styles.activeFilter]}
            onPress={() => setFilterStatus('published')}
          >
            <Text style={[styles.quickFilterText, filterStatus === 'published' && styles.activeFilterText]}>
              Publiées ({callSheets.filter(cs => cs.status === 'published').length})
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.quickFilter, filterStatus === 'draft' && styles.activeFilter]}
            onPress={() => setFilterStatus('draft')}
          >
            <Text style={[styles.quickFilterText, filterStatus === 'draft' && styles.activeFilterText]}>
              Brouillons ({callSheets.filter(cs => cs.status === 'draft').length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.quickFilter}
            onPress={() => setSortBy(sortBy === 'date' ? 'title' : 'date')}
          >
            <Text style={styles.quickFilterText}>
              Tri: {sortBy === 'date' ? 'Date' : 'Titre'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Sélecteur de date rapide */}
      <View style={styles.dateSelector}>
        <TouchableOpacity 
          style={styles.dateButton}
          onPress={() => setShowDatePicker(true)}
        >
          <Calendar size={16} color="#3b82f6" />
          <Text style={styles.dateButtonText}>
            {formatDate(selectedDate).dayName} {formatDate(selectedDate).dayMonth}
          </Text>
          <ChevronDown size={16} color="#6b7280" />
        </TouchableOpacity>

        {canEdit && (
          <TouchableOpacity 
            style={styles.createButton}
            onPress={onCreateNew}
          >
            <Plus size={16} color="white" />
            <Text style={styles.createButtonText}>Nouveau</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Liste des call sheets */}
      <ScrollView style={styles.callSheetsList} showsVerticalScrollIndicator={false}>
        {filteredCallSheets.length > 0 ? (
          filteredCallSheets.map((callSheet) => {
            const dateInfo = formatDate(callSheet.basicInfo?.date);
            return (
              <TouchableOpacity
                key={callSheet.id}
                style={[
                  styles.callSheetItem,
                  callSheet.basicInfo?.date === selectedDate && styles.selectedCallSheet
                ]}
                onPress={() => onDateSelect(callSheet.basicInfo?.date)}
              >
                <View style={styles.callSheetHeader}>
                  <View style={styles.callSheetDate}>
                    <Text style={[
                      styles.callSheetDayName,
                      dateInfo.isToday && styles.todayText,
                      dateInfo.isPast && styles.pastText
                    ]}>
                      {dateInfo.dayName}
                    </Text>
                    <Text style={styles.callSheetDayMonth}>{dateInfo.dayMonth}</Text>
                  </View>

                  <View style={styles.callSheetInfo}>
                    <Text style={styles.callSheetTitle}>
                      {callSheet.basicInfo?.projectTitle || 'Sans titre'}
                    </Text>
                    <Text style={styles.callSheetMeta}>
                      Jour {callSheet.basicInfo?.shootingDay || 1} • 
                      Crew Call: {callSheet.basicInfo?.crewCall || '--'}
                    </Text>
                  </View>

                  <View style={styles.callSheetActions}>
                    <View style={[
                      styles.statusBadge,
                      callSheet.status === 'published' ? styles.publishedBadge : styles.draftBadge
                    ]}>
                      <Text style={styles.statusText}>
                        {callSheet.status === 'published' ? 'Publiée' : 'Brouillon'}
                      </Text>
                    </View>

                    {callSheet.status === 'published' ? (
                      <Eye size={16} color="#10b981" />
                    ) : (
                      <Edit3 size={16} color="#f59e0b" />
                    )}
                  </View>
                </View>

                {callSheet.schedule?.length > 0 && (
                  <View style={styles.callSheetPreview}>
                    <Text style={styles.previewText}>
                      {callSheet.schedule.length} scène{callSheet.schedule.length > 1 ? 's' : ''} • 
                      {callSheet.cast?.length || 0} acteur{callSheet.cast?.length > 1 ? 's' : ''}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })
        ) : (
          <View style={styles.emptyState}>
            <Calendar size={48} color="#d1d5db" />
            <Text style={styles.emptyTitle}>Aucune call sheet trouvée</Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery || filterStatus !== 'all' 
                ? 'Essayez de modifier vos filtres de recherche'
                : 'Créez votre première call sheet'}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Modal sélecteur de date */}
      <Modal visible={showDatePicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.datePickerModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Sélectionner une date</Text>
              <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.dateOptions}>
              {dateOptions.map(date => {
                const dateInfo = formatDate(date);
                const hasCallSheet = getCallSheetForDate(date);
                
                return (
                  <TouchableOpacity
                    key={date}
                    style={[
                      styles.dateOption,
                      date === selectedDate && styles.selectedDateOption,
                      hasCallSheet && styles.dateWithCallSheet
                    ]}
                    onPress={() => {
                      onDateSelect(date);
                      setShowDatePicker(false);
                    }}
                  >
                    <View style={styles.dateOptionContent}>
                      <Text style={[
                        styles.dateOptionDay,
                        dateInfo.isToday && styles.todayText,
                        date === selectedDate && styles.selectedText
                      ]}>
                        {dateInfo.dayName}
                      </Text>
                      <Text style={[
                        styles.dateOptionDate,
                        date === selectedDate && styles.selectedText
                      ]}>
                        {dateInfo.dayMonth}
                      </Text>
                    </View>
                    
                    {hasCallSheet && (
                      <View style={styles.callSheetIndicator}>
                        <View style={[
                          styles.callSheetDot,
                          hasCallSheet.status === 'published' ? styles.publishedDot : styles.draftDot
                        ]} />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f9fafb',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },

  // Recherche
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1f2937',
  },
  filterButton: {
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },

  // Filtres rapides
  quickFilters: {
    marginBottom: 16,
  },
  quickFilter: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  activeFilter: {
    backgroundColor: '#3b82f6',
  },
  quickFilterText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  activeFilterText: {
    color: 'white',
  },

  // Sélecteur de date
  dateSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  dateButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3b82f6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  createButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },

  // Liste des call sheets
  callSheetsList: {
    maxHeight: 400,
  },
  callSheetItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  selectedCallSheet: {
    borderColor: '#3b82f6',
    borderWidth: 2,
  },
  callSheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  callSheetDate: {
    alignItems: 'center',
    marginRight: 16,
    minWidth: 60,
  },
  callSheetDayName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
  },
  todayText: {
    color: '#3b82f6',
  },
  pastText: {
    color: '#9ca3af',
  },
  callSheetDayMonth: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  callSheetInfo: {
    flex: 1,
  },
  callSheetTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  callSheetMeta: {
    fontSize: 14,
    color: '#6b7280',
  },
  callSheetActions: {
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  publishedBadge: {
    backgroundColor: '#d1fae5',
  },
  draftBadge: {
    backgroundColor: '#fef3c7',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1f2937',
  },
  callSheetPreview: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  previewText: {
    fontSize: 12,
    color: '#9ca3af',
  },

  // État vide
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },

  // Modal de date
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  datePickerModal: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
  },
  modalClose: {
    fontSize: 18,
    color: '#6b7280',
  },
  dateOptions: {
    padding: 16,
  },
  dateOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 4,
  },
  selectedDateOption: {
    backgroundColor: '#eff6ff',
  },
  dateWithCallSheet: {
    backgroundColor: '#f9fafb',
  },
  dateOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dateOptionDay: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
    minWidth: 80,
  },
  dateOptionDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  selectedText: {
    color: '#3b82f6',
  },
  callSheetIndicator: {
    marginLeft: 12,
  },
  callSheetDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  publishedDot: {
    backgroundColor: '#10b981',
  },
  draftDot: {
    backgroundColor: '#f59e0b',
  },
});

export default CallSheetNavigator;