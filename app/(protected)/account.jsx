// app/account.jsx - Version complète avec intégration permissions
import React, { useState, useEffect } from 'react';
import { 
  ScrollView, 
  View, 
  Text, 
  TextInput, 
  Image, 
  StyleSheet, 
  TouchableOpacity, 
  ActivityIndicator 
} from 'react-native';
import { useRouter } from 'expo-router';
import { getAuth, updateProfile, updateEmail, updatePassword } from 'firebase/auth';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import * as ImagePicker from 'expo-image-picker';
import { 
  User, 
  Mail, 
  Lock, 
  Camera, 
  Save, 
  Edit3,
  Shield,
  Image as ImageIcon,
  Settings,
  ChevronRight
} from 'lucide-react-native';
import { shadows } from '../../utils/styleUtils';
import PageHeader from '../../components/PageHeader';
import CustomModal from '../../components/CustomModal';

const AccountScreen = () => {
  const router = useRouter();
  const auth = getAuth();
  const user = auth.currentUser;
  
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [title, setTitle] = useState('');
  const [password, setPassword] = useState('');
  const [photoURL, setPhotoURL] = useState(user?.photoURL || null);
  const [uploading, setUploading] = useState(false);
  const [updating, setUpdating] = useState(false);
  
  // États pour les modals
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [showImagePickerModal, setShowImagePickerModal] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [modalTitle, setModalTitle] = useState('');

  const handleUpdateProfile = async () => {
    setUpdating(true);
    
    try {
      // Mettre à jour le profil Firebase
      await updateProfile(user, {
        displayName,
        photoURL,
      });

      // Mettre à jour l'email si changé
      if (email !== user.email) {
        await updateEmail(user, email);
      }

      // Mettre à jour le mot de passe si fourni
      if (password) {
        await updatePassword(user, password);
        setPassword(''); // Vider le champ après mise à jour
      }

      setModalTitle('Profil mis à jour');
      setModalMessage('Votre profil a été mis à jour avec succès.');
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Update profile error:', error);
      setModalTitle('Erreur de mise à jour');
      setModalMessage(`Impossible de mettre à jour le profil: ${error.message}`);
      setShowErrorModal(true);
    } finally {
      setUpdating(false);
    }
  };

  const pickImageFromLibrary = async () => {
    setShowImagePickerModal(false);
    
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      quality: 0.7,
      aspect: [1, 1],
    });

    if (!result.canceled && result.assets.length > 0) {
      const image = result.assets[0];
      await uploadProfileImage(image.uri);
    }
  };

  const takePicture = async () => {
    setShowImagePickerModal(false);
    
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.7,
      aspect: [1, 1],
    });

    if (!result.canceled && result.assets.length > 0) {
      const image = result.assets[0];
      await uploadProfileImage(image.uri);
    }
  };

  const uploadProfileImage = async (uri) => {
    try {
      setUploading(true);
      const blob = await (await fetch(uri)).blob();
      const storage = getStorage();
      const storageRef = ref(storage, `users/${user.uid}/profile.jpg`);
      
      await uploadBytes(storageRef, blob);
      const downloadURL = await getDownloadURL(storageRef);
      
      setPhotoURL(downloadURL);
      setModalTitle('Photo mise à jour');
      setModalMessage('Votre photo de profil a été mise à jour avec succès.');
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Upload error:', error);
      setModalTitle('Erreur d\'upload');
      setModalMessage('Impossible de télécharger l\'image. Veuillez réessayer.');
      setShowErrorModal(true);
    } finally {
      setUploading(false);
    }
  };

  const InputField = ({ icon, label, placeholder, value, onChangeText, secureTextEntry = false, keyboardType = 'default', autoCapitalize = 'sentences' }) => (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.inputWrapper}>
        <View style={styles.inputIcon}>
          {icon}
        </View>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          placeholderTextColor="#9ca3af"
        />
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Header avec le nouveau composant PageHeader */}
      <PageHeader
        title="Mon Profil"
        subtitle="Gérez vos informations personnelles"
        showCurrentProject={false}
        backgroundColor="#8b5cf6"
        rightComponent={
          <View style={styles.headerActions}>
            <TouchableOpacity 
              style={styles.settingsButton}
              onPress={() => {
                // Naviguer vers les paramètres avancés
                router.push('/account/settings');
              }}
            >
              <Settings size={20} color="white" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.editButton}
              onPress={() => {
                // Naviguer vers les paramètres généraux
                router.push('/settings');
              }}
            >
              <Edit3 size={20} color="white" />
            </TouchableOpacity>
          </View>
        }
        onProjectPress={() => {
          // Naviguer vers le profil dans le contexte du projet
          router.push('/project/team/profile');
        }}
      >
        {/* Informations rapides dans le header */}
        <View style={styles.headerInfo}>
          <View style={styles.headerStat}>
            <User size={16} color="white" />
            <Text style={styles.headerStatText}>
              {displayName || 'Nom non défini'}
            </Text>
          </View>
          <View style={styles.headerStat}>
            <Mail size={16} color="white" />
            <Text style={styles.headerStatText}>
              {email}
            </Text>
          </View>
        </View>
      </PageHeader>

      <View style={styles.content}>
        {/* Section Photo de profil */}
        <View style={styles.avatarSection}>
          <TouchableOpacity 
            style={styles.avatarContainer}
            onPress={() => setShowImagePickerModal(true)}
            disabled={uploading}
          >
            {photoURL ? (
              <Image
                source={{ uri: photoURL }}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <User size={48} color="#9ca3af" />
              </View>
            )}
            {uploading && (
              <View style={styles.uploadingOverlay}>
                <ActivityIndicator size="large" color="#8b5cf6" />
              </View>
            )}
            <View style={styles.cameraIcon}>
              <Camera size={20} color="white" />
            </View>
          </TouchableOpacity>
          <Text style={styles.changePhotoText}>
            {uploading ? 'Téléchargement...' : 'Touchez pour changer la photo'}
          </Text>
        </View>

        {/* Section Liens Rapides */}
        <View style={styles.quickLinksSection}>
          <Text style={styles.quickLinksTitle}>Paramètres</Text>
          
          <TouchableOpacity 
            style={styles.quickLinkItem}
            onPress={() => router.push('/account/settings')}
          >
            <View style={styles.quickLinkIcon}>
              <Shield size={20} color="#8b5cf6" />
            </View>
            <View style={styles.quickLinkContent}>
              <Text style={styles.quickLinkTitle}>Permissions & Sécurité</Text>
              <Text style={styles.quickLinkDescription}>
                Gérer vos autorisations et paramètres de sécurité
              </Text>
            </View>
            <ChevronRight size={16} color="#9ca3af" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.quickLinkItem}
            onPress={() => router.push('/settings')}
          >
            <View style={styles.quickLinkIcon}>
              <Settings size={20} color="#6b7280" />
            </View>
            <View style={styles.quickLinkContent}>
              <Text style={styles.quickLinkTitle}>Paramètres Généraux</Text>
              <Text style={styles.quickLinkDescription}>
                Notifications, thème et préférences générales
              </Text>
            </View>
            <ChevronRight size={16} color="#9ca3af" />
          </TouchableOpacity>
        </View>

        {/* Formulaire */}
        <View style={styles.form}>
          <Text style={styles.formTitle}>Informations Personnelles</Text>
          
          <InputField
            icon={<User size={20} color="#6b7280" />}
            label="Nom complet"
            placeholder="Entrez votre nom complet"
            value={displayName}
            onChangeText={setDisplayName}
          />

          <InputField
            icon={<Shield size={20} color="#6b7280" />}
            label="Titre ou rôle"
            placeholder="ex: Réalisateur, Directeur Photo"
            value={title}
            onChangeText={setTitle}
          />

          <InputField
            icon={<Mail size={20} color="#6b7280" />}
            label="Adresse email"
            placeholder="votre@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <InputField
            icon={<Lock size={20} color="#6b7280" />}
            label="Nouveau mot de passe"
            placeholder="Laissez vide pour conserver l'actuel"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={true}
          />

          {/* Bouton de sauvegarde */}
          <TouchableOpacity
            style={[styles.saveButton, (updating || uploading) && styles.saveButtonDisabled]}
            onPress={handleUpdateProfile}
            disabled={updating || uploading}
          >
            {updating ? (
              <ActivityIndicator size={20} color="white" />
            ) : (
              <Save size={20} color="white" />
            )}
            <Text style={styles.saveButtonText}>
              {updating ? 'Mise à jour...' : 'Sauvegarder les modifications'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Informations de sécurité */}
        <View style={styles.securityInfo}>
          <View style={styles.securityHeader}>
            <Shield size={20} color="#6b7280" />
            <Text style={styles.securityTitle}>Sécurité du compte</Text>
          </View>
          <Text style={styles.securityText}>
            • Utilisez un mot de passe fort avec au moins 8 caractères
          </Text>
          <Text style={styles.securityText}>
            • Votre email sera utilisé pour la récupération de compte
          </Text>
          <Text style={styles.securityText}>
            • Vos informations sont chiffrées et sécurisées
          </Text>
        </View>
      </View>

      {/* Modal de sélection d'image */}
      <CustomModal
        visible={showImagePickerModal}
        type="info"
        title="Changer la photo de profil"
        message="Comment souhaitez-vous ajouter votre photo ?"
        onClose={() => setShowImagePickerModal(false)}
        primaryButton={{
          text: "Galerie",
          onPress: pickImageFromLibrary
        }}
        secondaryButton={{
          text: "Appareil photo",
          onPress: takePicture
        }}
      />

      {/* Modal de succès */}
      <CustomModal
        visible={showSuccessModal}
        type="success"
        title={modalTitle}
        message={modalMessage}
        onClose={() => setShowSuccessModal(false)}
        primaryButton={{
          text: "Parfait !",
          onPress: () => setShowSuccessModal(false)
        }}
      />

      {/* Modal d'erreur */}
      <CustomModal
        visible={showErrorModal}
        type="error"
        title={modalTitle}
        message={modalMessage}
        onClose={() => setShowErrorModal(false)}
        primaryButton={{
          text: "Réessayer",
          onPress: () => setShowErrorModal(false)
        }}
        secondaryButton={{
          text: "Fermer",
          onPress: () => setShowErrorModal(false)
        }}
      />
    </ScrollView>
  );
};

export default AccountScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  
  // Actions du header
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  
  settingsButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 20,
  },
  
  editButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 20,
  },
  
  // Styles pour les informations dans le header
  headerInfo: {
    marginTop: 12,
  },
  headerStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  headerStatText: {
    color: 'white',
    fontSize: 14,
    opacity: 0.9,
    fontWeight: '500',
  },
  
  // Contenu principal
  content: {
    padding: 16,
    paddingTop: 0,
  },
  
  // Section avatar
  avatarSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#e5e7eb',
    borderWidth: 4,
    borderColor: 'white',
    ...shadows.large,
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#f3f4f6',
    borderWidth: 4,
    borderColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.large,
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#8b5cf6',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'white',
  },
  changePhotoText: {
    color: '#6b7280',
    fontSize: 14,
    fontWeight: '500',
  },
  
  // Section Liens Rapides
  quickLinksSection: {
    marginBottom: 32,
  },

  quickLinksTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
  },

  quickLinkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    ...shadows.small,
  },

  quickLinkIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  quickLinkContent: {
    flex: 1,
  },

  quickLinkTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 2,
  },

  quickLinkDescription: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
  },
  
  // Formulaire
  form: {
    marginBottom: 32,
  },
  
  formTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
  },
  
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    ...shadows.small,
  },
  inputIcon: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
  input: {
    flex: 1,
    height: 48,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#374151',
  },
  
  // Bouton de sauvegarde
  saveButton: {
    backgroundColor: '#8b5cf6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 8,
    ...shadows.medium,
  },
  saveButtonDisabled: {
    backgroundColor: '#9ca3af',
    opacity: 0.6,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  
  // Informations de sécurité
  securityInfo: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    ...shadows.small,
  },
  securityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  securityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginLeft: 8,
  },
  securityText: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    marginBottom: 4,
  },
});