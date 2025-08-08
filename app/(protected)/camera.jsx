// app/camera.jsx
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Camera as CameraIcon, RecordCircle, Aperture } from 'lucide-react-native';

const CameraScreen = () => {
  const [isRecording, setIsRecording] = useState(false);

  const handleRecordToggle = () => {
    setIsRecording(!isRecording);
  };

  return (
    <View style={styles.container}>
      <View style={styles.previewArea}>
        <Text style={styles.previewText}>[ Prévisualisation Caméra ]</Text>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Aperture size={20} color="#9333ea" />
          <Text style={styles.infoLabel}>Focale</Text>
          <Text style={styles.infoValue}>35mm</Text>
        </View>
        <View style={styles.infoItem}>
          <CameraIcon size={20} color="#2563eb" />
          <Text style={styles.infoLabel}>Résolution</Text>
          <Text style={styles.infoValue}>4K UHD</Text>
        </View>
        <View style={styles.infoItem}>
          <RecordCircle size={20} color={isRecording ? '#dc2626' : '#6b7280'} />
          <Text style={styles.infoLabel}>Framerate</Text>
          <Text style={styles.infoValue}>24 fps</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.recordButton, isRecording && styles.recording]}
        onPress={handleRecordToggle}
      >
        <RecordCircle size={48} color={isRecording ? 'white' : '#dc2626'} />
        <Text style={styles.recordText}>{isRecording ? 'ARRÊTER' : 'REC'}</Text>
      </TouchableOpacity>
    </View>
  );
};

export default CameraScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 16,
    justifyContent: 'space-between',
  },
  previewArea: {
    flex: 1,
    backgroundColor: '#1f2937',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  previewText: {
    color: '#9ca3af',
    fontSize: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    backgroundColor: '#111827',
    borderRadius: 12,
    marginBottom: 20,
  },
  infoItem: {
    alignItems: 'center',
  },
  infoLabel: {
    color: '#9ca3af',
    fontSize: 12,
  },
  infoValue: {
    color: '#f9fafb',
    fontSize: 16,
    fontWeight: '600',
  },
  recordButton: {
    alignSelf: 'center',
    backgroundColor: '#fff',
    borderRadius: 100,
    padding: 16,
    alignItems: 'center',
  },
  recording: {
    backgroundColor: '#dc2626',
  },
  recordText: {
    marginTop: 8,
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
