import React, { Component, ReactNode } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { theme } from '../theme';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Error captured to show recovery UI instead of crashing
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <View style={styles.card}>
            <Text style={styles.title}>Something went wrong</Text>
            <Text style={styles.subtitle}>
              कुछ तकनीकी समस्या आई है। कृपया ऐप को फिर से लोड करें।
            </Text>
            <Text style={styles.desc}>
              Your saved work is safe. Tap below to reload the screen.
            </Text>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={this.handleRetry}
              style={styles.button}
            >
              <Text style={styles.buttonText}>Reload / पुनः प्रयास करें</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.warmCream,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: theme.colors.white,
    borderRadius: theme.radius.lg,
    padding: 24,
    borderWidth: 1.5,
    borderColor: theme.colors.cardBorder,
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.colors.deepBrown,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.dustyPinkDark,
    textAlign: 'center',
  },
  desc: {
    fontSize: 13,
    color: theme.colors.mutedGrey,
    textAlign: 'center',
    lineHeight: 19,
  },
  button: {
    marginTop: 8,
    backgroundColor: theme.colors.dustyPink,
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: theme.radius.md,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '800',
    color: theme.colors.deepBrownDark,
  },
});
