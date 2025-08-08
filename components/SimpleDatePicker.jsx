// components/SimpleDatePicker.jsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  FlatList
} from 'react-native';
import { ChevronLeft, ChevronRight, X } from 'lucide-react-native';

export default function SimpleDatePicker({ visible, onClose, onDateSelect, initialDate }) {
  const [currentDate, setCurrentDate] = useState(initialDate || new Date());
  const [viewMonth, setViewMonth] = useState(new Date());

  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const days = [];
    for (let i = 0; i < 42; i++) {
      const day = new Date(startDate);
      day.setDate(startDate.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const changeMonth = (direction) => {
    const newDate = new Date(viewMonth);
    newDate.setMonth(viewMonth.getMonth() + direction);
    setViewMonth(newDate);
  };

  const selectDate = (date) => {
    setCurrentDate(date);
    onDateSelect(date);
    onClose();
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date) => {
    return currentDate && date.toDateString() === currentDate.toDateString();
  };

  const isCurrentMonth = (date) => {
    return date.getMonth() === viewMonth.getMonth();
  };

  const renderDay = ({ item: date }) => (
    <TouchableOpacity
      style={[
        styles.dayButton,
        !isCurrentMonth(date) && styles.otherMonth,
        isToday(date) && styles.today,
        isSelected(date) && styles.selected
      ]}
      onPress={() => selectDate(date)}
    >
      <Text style={[
        styles.dayText,
        !isCurrentMonth(date) && styles.otherMonthText,
        isToday(date) && styles.todayText,
        isSelected(date) && styles.selectedText
      ]}>
        {date.getDate()}
      </Text>
    </TouchableOpacity>
  );

  const days = getDaysInMonth(viewMonth);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.calendar}>
          {/* En-tête */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => changeMonth(-1)}>
              <ChevronLeft size={24} color="#374151" />
            </TouchableOpacity>
            
            <Text style={styles.monthYear}>
              {monthNames[viewMonth.getMonth()]} {viewMonth.getFullYear()}
            </Text>
            
            <TouchableOpacity onPress={() => changeMonth(1)}>
              <ChevronRight size={24} color="#374151" />
            </TouchableOpacity>
            
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          {/* Jours de la semaine */}
          <View style={styles.weekDays}>
            {['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'].map(day => (
              <Text key={day} style={styles.weekDayText}>{day}</Text>
            ))}
          </View>

          {/* Grille des jours */}
          <FlatList
            data={days}
            renderItem={renderDay}
            numColumns={7}
            keyExtractor={(item) => item.toISOString()}
            style={styles.daysGrid}
          />

          {/* Boutons d'action */}
          <View style={styles.actions}>
            <TouchableOpacity 
              style={styles.todayButton}
              onPress={() => selectDate(new Date())}
            >
              <Text style={styles.todayButtonText}>Aujourd'hui</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  calendar: {
    backgroundColor: 'white',
    borderRadius: 12,
    margin: 20,
    width: '90%',
    maxWidth: 350,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },

  monthYear: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
    textAlign: 'center',
  },

  closeButton: {
    padding: 4,
  },

  weekDays: {
    flexDirection: 'row',
    paddingVertical: 8,
    backgroundColor: '#f9fafb',
  },

  weekDayText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },

  daysGrid: {
    maxHeight: 250,
  },

  dayButton: {
    flex: 1,
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 1,
  },

  dayText: {
    fontSize: 16,
    color: '#374151',
  },

  otherMonth: {
    opacity: 0.3,
  },

  otherMonthText: {
    color: '#9ca3af',
  },

  today: {
    backgroundColor: '#f97316',
    borderRadius: 20,
  },

  todayText: {
    color: 'white',
    fontWeight: 'bold',
  },

  selected: {
    backgroundColor: '#3b82f6',
    borderRadius: 20,
  },

  selectedText: {
    color: 'white',
    fontWeight: 'bold',
  },

  actions: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },

  todayButton: {
    backgroundColor: '#f97316',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },

  todayButtonText: {
    color: 'white',
    fontWeight: '600',
  },
});