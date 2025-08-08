// components/CustomModal.jsx
import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { X, AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react-native';

const { width } = Dimensions.get('window');

export default function CustomModal({
  visible = false,
  onClose,
  title,
  message,
  type = 'info', // 'success', 'error', 'warning', 'info', 'confirm'
  primaryButton = null,
  secondaryButton = null,
  showCloseButton = true,
  closeOnBackdropPress = true,
}) {
  const getIconAndColors = () => {
    switch (type) {
      case 'success':
        return {
          icon: <CheckCircle color="white" size={24} />,
          colors: ['#10B981', '#059669'],
          borderColor: '#10B981',
        };
      case 'error':
        return {
          icon: <AlertCircle color="white" size={24} />,
          colors: ['#EF4444', '#DC2626'],
          borderColor: '#EF4444',
        };
      case 'warning':
        return {
          icon: <AlertTriangle color="white" size={24} />,
          colors: ['#F59E0B', '#D97706'],
          borderColor: '#F59E0B',
        };
      case 'confirm':
        return {
          icon: <AlertCircle color="white" size={24} />,
          colors: ['#8B5CF6', '#7C3AED'],
          borderColor: '#8B5CF6',
        };
      default:
        return {
          icon: <Info color="white" size={24} />,
          colors: ['#3B82F6', '#2563EB'],
          borderColor: '#3B82F6',
        };
    }
  };

  const { icon, colors, borderColor } = getIconAndColors();

  const handleBackdropPress = () => {
    if (closeOnBackdropPress && onClose) {
      onClose();
    }
  };

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={handleBackdropPress}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.modalContainer}>
              {/* Header avec icône */}
              <View style={[styles.header, { borderBottomColor: borderColor }]}>
                <LinearGradient
                  colors={colors}
                  style={styles.iconContainer}
                >
                  {icon}
                </LinearGradient>
                
                {showCloseButton && (
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={onClose}
                  >
                    <X color="#6B7280" size={20} />
                  </TouchableOpacity>
                )}
              </View>

              {/* Contenu */}
              <View style={styles.content}>
                {title && (
                  <Text style={styles.title}>{title}</Text>
                )}
                {message && (
                  <Text style={styles.message}>{message}</Text>
                )}
              </View>

              {/* Boutons d'action */}
              {(primaryButton || secondaryButton) && (
                <View style={styles.buttonContainer}>
                  {secondaryButton && (
                    <TouchableOpacity
                      style={[styles.button, styles.secondaryButton]}
                      onPress={secondaryButton.onPress}
                      disabled={secondaryButton.loading}
                    >
                      <Text style={styles.secondaryButtonText}>
                        {secondaryButton.text}
                      </Text>
                    </TouchableOpacity>
                  )}
                  
                  {primaryButton && (
                    <TouchableOpacity
                      style={[
                        styles.button,
                        styles.primaryButton,
                        { backgroundColor: colors[1] }
                      ]}
                      onPress={primaryButton.onPress}
                      disabled={primaryButton.loading}
                    >
                      <Text style={styles.primaryButtonText}>
                        {primaryButton.text}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  header: {
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    position: 'relative',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    padding: 4,
  },
  content: {
    padding: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  primaryButton: {
    backgroundColor: '#8B5CF6',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  primaryButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  secondaryButtonText: {
    color: '#6B7280',
    fontWeight: '500',
    fontSize: 14,
  },
});