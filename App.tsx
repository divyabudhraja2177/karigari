import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  SafeAreaProvider,
  SafeAreaView,
  initialWindowMetrics,
} from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/context/AppContext';
import { theme } from './src/theme';
import { useResponsive } from './src/utils/responsive';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { WelcomeScreen } from './src/components/WelcomeScreen';
import { ArtisanHeader } from './src/components/ArtisanHeader';
import { ArtisanNav } from './src/components/ArtisanNav';
import { ArtisanHome } from './src/components/ArtisanHome';
import { ArtisanOrders } from './src/components/ArtisanOrders';
import { ArtisanEarnings } from './src/components/ArtisanEarnings';
import { ArtisanHours } from './src/components/ArtisanHours';
import { ArtisanMaterials } from './src/components/ArtisanMaterials';
import { ArtisanSurveys } from './src/components/ArtisanSurveys';
import { ArtisanProfile } from './src/components/ArtisanProfile';
import { MobileImpactAnalytics } from './src/components/MobileImpactAnalytics';

const MainScreen: React.FC = () => {
  const { isHydrated, hasPassedWelcome, currentTab, toast } = useApp();
  const { toastBottomOffset, horizontalPadding, contentMaxWidth } = useResponsive();

  if (!isHydrated) {
    return (
      <View style={styles.loadingScreen}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color={theme.colors.dustyPinkDark} />
      </View>
    );
  }

  if (!hasPassedWelcome) {
    return <WelcomeScreen />;
  }

  const renderActiveScreen = () => {
    switch (currentTab) {
      case 'home':
        return <ArtisanHome />;
      case 'orders':
        return <ArtisanOrders />;
      case 'earnings':
        return <ArtisanEarnings />;
      case 'hours':
        return <ArtisanHours />;
      case 'materials':
        return <ArtisanMaterials />;
      case 'surveys':
        return <ArtisanSurveys />;
      case 'profile':
        return <ArtisanProfile />;
      case 'impact':
        return <MobileImpactAnalytics />;
      default:
        return <ArtisanHome />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />
      <View style={styles.container}>
        <ArtisanHeader />

        <View style={styles.screenContainer}>
          {renderActiveScreen()}
        </View>

        <ArtisanNav />

        {/* Global Floating Toast */}
        {toast && (
          <View
            pointerEvents="none"
            style={[
              styles.toastWrapper,
              {
                bottom: toastBottomOffset,
                paddingHorizontal: horizontalPadding,
              },
            ]}
          >
            <View
              style={[
                styles.toastContainer,
                { maxWidth: contentMaxWidth },
                toast.type === 'error'
                  ? styles.toastError
                  : toast.type === 'info'
                  ? styles.toastInfo
                  : styles.toastSuccess
              ]}
            >
              <Text style={styles.toastText}>{toast.message}</Text>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <AppProvider>
          <MainScreen />
        </AppProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    backgroundColor: theme.colors.warmCream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.white,
  },
  container: {
    flex: 1,
    backgroundColor: theme.colors.warmCream,
  },
  screenContainer: {
    flex: 1,
    backgroundColor: theme.colors.warmCream,
  },
  toastWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 9999,
  },
  toastContainer: {
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    alignItems: 'center',
  },
  toastSuccess: {
    backgroundColor: theme.colors.sageGreenDark,
  },
  toastError: {
    backgroundColor: '#DC2626',
  },
  toastInfo: {
    backgroundColor: theme.colors.deepBrown,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});
