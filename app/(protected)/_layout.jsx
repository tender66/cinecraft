// app/(protected)/_layout.jsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Platform,
  useWindowDimensions,
  Image,
  Modal,
} from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import {
  Film,
  Camera,
  Calculator,
  FileText,
  Calendar,
  Eye,
  Settings as Gear,
  User,
  LogOut,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { shadows } from '../../utils/styleUtils';

const originalWarn = console.warn;
console.warn = (...args) => {
  // Filtrer le warning spécifique des shadows deprecated
  if (args[0] && typeof args[0] === 'string' && args[0].includes('shadow*" style props are deprecated')) {
    return; // Ignorer ce warning
  }
  originalWarn.apply(console, args);
};

const allTabs = [
  { id: 'projects', label: 'Projets', icon: Camera },  
  { id: 'dashboard', label: 'Tableau de Bord', icon: Film },
  { id: 'tools', label: 'Outils', icon: Calculator },
  { id: 'shotlist', label: 'Shot List', icon: FileText },
  { id: 'callsheet', label: 'Call Sheet', icon: Calendar, notification: true },
  { id: 'viewfinder', label: 'Viewfinder', icon: Eye, mobileOnly: true },
  { id: 'equipment', label: 'Équipement', icon: Gear },
];

export default function ProtectedLayout() {
  const router = useRouter();
  const segments = useSegments();
  const activeTab = segments[1] || 'dashboard';
  const { width, height } = useWindowDimensions();
  const isSmallScreen = width < 768;
  const insets = useSafeAreaInsets();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const tabs = allTabs.filter(tab => {
    if (tab.mobileOnly) {
      return isSmallScreen;
    }
    return true;
  });

  const isLandscape = width > height;
  const isViewfinderPage = activeTab === 'viewfinder';
  const shouldHideLayout = isLandscape && isViewfinderPage;

  const { user, logout } = useAuth();

  useEffect(() => {
    if (shouldHideLayout && isUserMenuOpen) {
      setIsUserMenuOpen(false);
    }
  }, [shouldHideLayout]);

  const handleTabPress = (route) => {
    router.push(`/${route}`);
  };

  const handleUserMenuPress = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  const handleMenuItemPress = async (action) => {
    setIsUserMenuOpen(false);
    
    switch (action) {
      case 'account':
        router.push('/account');
        break;
      case 'settings':
        router.push('/settings');
        break;
      case 'logout':
        try {
          setLogoutLoading(true);
          await logout();
          console.log("Navigating to /account");
          router.replace('../login');
        } catch (error) {
          console.error('Erreur lors de la déconnexion:', error);
        } finally {
          setLogoutLoading(false);
        }
        break;
    }
  };

  const getTabWidth = () => {
    return isSmallScreen ? (width - 80) / 4 : 'auto';
  };

  const UserAvatar = () => {
    const photoUrl = user?.photoURL;
    
    if (photoUrl) {
      return (
        <Image 
          source={{ uri: photoUrl }} 
          style={styles.userAvatar}
        />
      );
    }
    
    const displayName = user?.displayName || user?.email || 'U';
    const initials = displayName
      .split(' ')
      .map(name => name[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
    
    return (
      <LinearGradient
        colors={['#A855F7', '#EC4899']}
        style={styles.userAvatar}
      >
        <Text style={styles.userInitials}>{initials}</Text>
      </LinearGradient>
    );
  };

  if (shouldHideLayout) {
    return <Slot />;
  }

  return (
    <View style={{ flex: 1 }}>
      {/* HEADER */}
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <View style={styles.logoContainer}>
          <LinearGradient
            colors={['#A855F7', '#EC4899']}
            style={styles.logoCircle}
          >
            <Film color="white" size={24} />
          </LinearGradient>
          <Text style={styles.logoText}>CineCraft</Text>
        </View>
        
        <View style={styles.userMenuContainer}>
          <TouchableOpacity 
            onPress={handleUserMenuPress}
            style={styles.userMenuButton}
          >
            <UserAvatar />
          </TouchableOpacity>
          
          {isUserMenuOpen && (
            <View style={styles.userDropdown}>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>
                  {user?.displayName || 'Utilisateur'}
                </Text>
                <Text style={styles.userEmail}>
                  {user?.email || 'email@example.com'}
                </Text>
              </View>
              
              <View style={styles.menuDivider} />
              
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => handleMenuItemPress('account')}
              >
                <User size={18} color="#374151" />
                <Text style={styles.menuItemText}>Mon compte</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => handleMenuItemPress('settings')}
              >
                <Gear size={18} color="#374151" />
                <Text style={styles.menuItemText}>Paramètres</Text>
              </TouchableOpacity>
              
              <View style={styles.menuDivider} />
              
              <TouchableOpacity 
                style={[styles.menuItem, logoutLoading && styles.menuItemDisabled]}
                onPress={() => handleMenuItemPress('logout')}
                disabled={logoutLoading}
              >
                <LogOut size={18} color={logoutLoading ? "#9CA3AF" : "#EF4444"} />
                <Text style={[
                  styles.menuItemText, 
                  { color: logoutLoading ? "#9CA3AF" : "#EF4444" }
                ]}>
                  {logoutLoading ? 'Déconnexion...' : 'Déconnexion'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      {/* NAV TABS */}
      {isSmallScreen ? (
        <View style={styles.tabContainerMobile}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabBar}
            style={styles.scrollViewMobile}
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const Icon = tab.icon;
              const tabContent = (
                <>
                  <Icon size={18} color={isActive ? 'white' : '#374151'} />
                  <Text
                    style={[
                      styles.tabTextMobile,
                      isActive && { color: 'white', fontWeight: 'bold' },
                    ]}
                  >
                    {tab.label}
                  </Text>
                  {tab.notification && (
                    <View style={styles.badge} />
                  )}
                </>
              );

              return (
                <TouchableOpacity
                  key={tab.id}
                  onPress={() => handleTabPress(tab.id)}
                  style={[styles.tabWrapperMobile, { minWidth: getTabWidth() }]}
                >
                  {isActive ? (
                    <LinearGradient
                      colors={['#A855F7', '#EC4899']}
                      style={styles.activeTabMobile}
                    >
                      {tabContent}
                    </LinearGradient>
                  ) : (
                    <View style={styles.tabItemMobile}>
                      {tabContent}
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      ) : (
        <View style={styles.tabBarDesktop}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            const tabContent = (
              <>
                <Icon size={20} color={isActive ? 'white' : '#374151'} />
                <Text
                  style={[
                    styles.tabText,
                    isActive && { color: 'white', fontWeight: 'bold' },
                  ]}
                >
                  {tab.label}
                </Text>
                {tab.notification && (
                  <View style={styles.badge} />
                )}
              </>
            );

            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => handleTabPress(tab.id)}
                style={styles.tabWrapperDesktop}
              >
                {isActive ? (
                  <LinearGradient
                    colors={['#A855F7', '#EC4899']}
                    style={styles.activeTab}
                  >
                    {tabContent}
                  </LinearGradient>
                ) : (
                  <View style={[styles.tabItem, Platform.OS === 'web' && styles.hoverable]}>
                    {tabContent}
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      <Slot />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 12,
    backgroundColor: 'white',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomColor: '#F1F5F9',
    borderBottomWidth: 1,
    zIndex: 10000,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  logoText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
  },

  // STYLES POUR LE MENU UTILISATEUR - SHADOWS CORRIGÉES
  userMenuContainer: {
    position: 'relative',
    zIndex: 10001,
  },
  userMenuButton: {
    padding: 2,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInitials: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  userDropdown: {
    position: 'absolute',
    right: 0,
    backgroundColor: 'white',
    borderRadius: 12,
    minWidth: 200,
    ...shadows.large,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    ...Platform.select({
      web: { top: 65 },
      default: { top: 50 },
    }),
    zIndex: 10002,
    ...Platform.select({
      web: {
        position: 'fixed',
      },
    }),
  },
  userInfo: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 14,
    color: '#64748B',
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  menuItemText: {
    fontSize: 15,
    color: '#374151',
    fontWeight: '500',
  },
  menuItemDisabled: {
    opacity: 0.6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },

  // STYLES MOBILE - SHADOWS CORRIGÉES
  tabContainerMobile: {
    backgroundColor: '#F9FAFB',
    height: 60,
  },
  scrollViewMobile: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    maxHeight: 60,
  },
  tabBar: {
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    gap: 4,
  },
  tabWrapperMobile: {
    height: 50,
    marginHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabItemMobile: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    height: '100%',
  },
  activeTabMobile: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    height: '100%',
    ...shadows.medium,
  },
  tabTextMobile: {
    fontSize: 12,
    color: '#374151',
    textAlign: 'center',
  },

  // STYLES DESKTOP - SHADOWS CORRIGÉES
  tabBarDesktop: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 8,
    backgroundColor: '#F9FAFB',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    zIndex: 1,
  },
  tabWrapperDesktop: {
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 16,
  },
  activeTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 16,
    ...shadows.medium,
  },
  tabText: {
    fontSize: 16,
    color: '#374151',
  },
  badge: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    position: 'absolute',
    top: 4,
    right: 4,
  },
  hoverable: {
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'background-color 0.2s',
      },
    }),
  },
});