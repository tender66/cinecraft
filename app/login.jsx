// app/login.jsx
import React, { useState, useEffect } from 'react';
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
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithCredential, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase/firebase';
import { useAuth } from '../contexts/AuthContext';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { makeRedirectUri } from 'expo-auth-session';
import { Film } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { shadows } from '../utils/styleUtils';
import CustomModal from '../components/CustomModal';

WebBrowser.maybeCompleteAuthSession();

export default function Login() {
  const router = useRouter();
  const { user, loading, setUser } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loadingBtn, setLoadingBtn] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  
  // États pour les modals
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [modalMessage, setModalMessage] = useState('');

  const redirectUri = makeRedirectUri({
    scheme: 'cinecraft',
    native: 'https://camkit-dzp090.web.app',
    useProxy: true,
  });

  const [request, response, promptAsync] = Google.useAuthRequest({
    expoClientId: '397655463494-s1g69t9qijsbr96abno8hc043875bj27.apps.googleusercontent.com',
    iosClientId: '397655463494-kammdtevkdv2fu6gjlg5to2o3qr5t6po.apps.googleusercontent.com',
    androidClientId: 'TON_ANDROID_CLIENT_ID.apps.googleusercontent.com',
    webClientId: '79505391605-97ooho00oflrco1hve4h773n640mdtbp.apps.googleusercontent.com',
    redirectUri,
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const { authentication } = response;
      handleGoogleSignIn(authentication.accessToken);
    }
  }, [response]);

  const handleLogin = async () => {
    setError('');
    setLoadingBtn(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.replace('/(protected)/projects');
    } catch (err) {
      setError('Email ou mot de passe incorrect');
    } finally {
      setLoadingBtn(false);
    }
  };

  const handleGoogleSignIn = async (accessToken) => {
    setError('');
    setLoadingBtn(true);
    try {
      const credential = GoogleAuthProvider.credential(null, accessToken);
      await signInWithCredential(auth, credential);
      router.replace('/(protected)/projects');
    } catch (err) {
      console.log(err);
      setError("Erreur lors de la connexion avec Google");
    } finally {
      setLoadingBtn(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError('Veuillez entrer votre adresse email');
      return;
    }

    setResetLoading(true);
    setError('');

    try {
      await sendPasswordResetEmail(auth, email);
      setModalMessage('Un email de réinitialisation de mot de passe a été envoyé à votre adresse email. Vérifiez votre boîte de réception et suivez les instructions.');
      setShowSuccessModal(true);
    } catch (err) {
      console.log(err);
      let errorMessage = 'Erreur lors de l\'envoi de l\'email';
      
      if (err.code === 'auth/user-not-found') {
        errorMessage = 'Aucun compte trouvé avec cette adresse email';
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = 'Adresse email invalide';
      } else if (err.code === 'auth/too-many-requests') {
        errorMessage = 'Trop de tentatives. Veuillez réessayer plus tard';
      }
      
      setModalMessage(errorMessage);
      setShowErrorModal(true);
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.select({ ios: 'padding', android: undefined })}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.formContainer}>
          <View style={styles.logoContainer}>
            <LinearGradient
              colors={['#A855F7', '#EC4899']}
              style={styles.logoCircle}
            >
              <Film color="white" size={40} />
            </LinearGradient>
            <Text style={styles.title}>CineCraft</Text>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#9CA3AF"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Mot de passe"
            placeholderTextColor="#9CA3AF"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          {error !== '' && <Text style={styles.errorText}>{error}</Text>}

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleLogin}
            disabled={loadingBtn}
          >
            {loadingBtn ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryButtonText}>Se connecter</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.forgotPasswordButton}
            onPress={handleForgotPassword}
            disabled={resetLoading}
          >
            {resetLoading ? (
              <ActivityIndicator color="#8B5CF6" size="small" />
            ) : (
              <Text style={styles.forgotPasswordText}>Mot de passe oublié ?</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.googleButton}
            onPress={() => promptAsync()}
            disabled={!request}
          >
            <Image
              source={require('../assets/images/google.png')}
              style={styles.googleIcon}
            />
            <Text style={styles.googleButtonText}>Continuer avec Google</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/register')}>
            <Text style={styles.linkText}>Pas encore de compte? Créez-en un</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modal de succès */}
      <CustomModal
        visible={showSuccessModal}
        type="success"
        title="Email envoyé !"
        message={modalMessage}
        onClose={() => setShowSuccessModal(false)}
        primaryButton={{
          text: "Compris",
          onPress: () => setShowSuccessModal(false)
        }}
      />

      {/* Modal d'erreur */}
      <CustomModal
        visible={showErrorModal}
        type="error"
        title="Erreur"
        message={modalMessage}
        onClose={() => setShowErrorModal(false)}
        primaryButton={{
          text: "Réessayer",
          onPress: () => setShowErrorModal(false)
        }}
      />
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
    justifyContent: 'center',
  },
  formContainer: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    ...shadows.large,
    elevation: 4,
    alignSelf: 'center',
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
    color: '#111827',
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
  forgotPasswordButton: {
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 8,
  },
  forgotPasswordText: {
    color: '#8B5CF6',
    fontSize: 14,
    textDecorationLine: 'underline',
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