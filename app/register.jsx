import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '../firebase/firebase';
import { useAuth } from '../contexts/AuthContext';
import { Film } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { shadows } from '../utils/styleUtils';

export default function Register() {
  const router = useRouter();
  const { signInWithGoogle } = useAuth();

  const [prenom, setPrenom] = useState('');
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const validateFields = () => {
    if (!prenom.trim()) return 'Le prénom est requis';
    if (!nom.trim()) return 'Le nom est requis';
    if (!email.trim()) return 'L’adresse courriel est requise';
    if (!password.trim()) return 'Le mot de passe est requis';
    return null;
  };

  const handleRegister = async () => {
    setErrorMsg('');
    const validationError = validateFields();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, {
        displayName: `${prenom} ${nom}`,
      });
      router.replace('/projects');
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        setErrorMsg('Cette adresse courriel est déjà utilisée.');
      } else {
        setErrorMsg(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      await signInWithGoogle();
      router.replace('/projects');
    } catch (error) {
      setErrorMsg('Erreur lors de l’inscription avec Google.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.select({ ios: 'padding', android: undefined })}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Logo */}
        <View style={styles.logoContainer}>
                     <LinearGradient
                       colors={['#A855F7', '#EC4899']}
                       style={styles.logoCircle}
                     >
                       <Film color="white" size={40} />
                     </LinearGradient>
          <Text style={styles.title}>CineCraft</Text>
        </View>

        {/* Champs */}
        <View style={styles.formContainer}>
          <TextInput
            placeholder="Prénom"
            placeholderTextColor="#9CA3AF"
            style={styles.input}
            value={prenom}
            onChangeText={setPrenom}
          />
          <TextInput
            placeholder="Nom"
            placeholderTextColor="#9CA3AF"
            style={styles.input}
            value={nom}
            onChangeText={setNom}
          />
          <TextInput
            placeholder="Adresse courriel"
            placeholderTextColor="#9CA3AF"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            placeholder="Mot de passe"
            placeholderTextColor="#9CA3AF"
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          {errorMsg !== '' && <Text style={styles.errorText}>{errorMsg}</Text>}

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryButtonText}>Créer mon compte</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.googleButton} onPress={handleGoogleSignup}>
            <Image
              source={require('../assets/images/google.png')}
              style={styles.googleIcon}
            />
            <Text style={styles.googleButtonText}>S'inscrire avec Google</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/login')}>
            <Text style={styles.linkText}>Déjà un compte ? Se connecter</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  formContainer: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    ...shadows.large,
    elevation: 4,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoBackground: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
      logoCircle: {
    width: 60,
    height: 60,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  primaryButton: {
    backgroundColor: '#8B5CF6',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#D1D5DB',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  googleIcon: {
    width: 20,
    height: 20,
    marginRight: 10,
  },
  googleButtonText: {
    fontSize: 16,
    color: '#111827',
  },
  linkText: {
    textAlign: 'center',
    color: '#6B7280',
    textDecorationLine: 'underline',
    marginTop: 8,
  },
  errorText: {
    color: '#DC2626',
    marginBottom: 8,
    textAlign: 'center',
  },
});
