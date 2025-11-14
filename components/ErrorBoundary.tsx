// components/ErrorBoundary.tsx
import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

class ErrorBoundary extends React.Component<{
  children: React.ReactNode;
  fallback?: React.ReactNode;
}, {
  hasError: boolean;
  error: Error | null;
}> {
  constructor(props: any) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null 
    };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('💥 ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <View style={styles.container}>
          <Text style={styles.emoji}>😢</Text>
          <Text style={styles.title}>Aduh, ada yang error nih!</Text>
          <Text style={styles.message}>
            {this.state.error?.message || 'Terjadi kesalahan tak terduga'}
          </Text>
          <Button 
            title="Coba Lagi Yuk~" 
            onPress={() => this.setState({ 
              hasError: false, 
              error: null 
            })} 
          />
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20
  },
  emoji: {
    fontSize: 50,
    marginBottom: 20
  },
  title: {
    fontSize: 18, 
    fontWeight: 'bold',
    color: '#ff6b6b',
    marginBottom: 10,
    textAlign: 'center'
  },
  message: {
    fontSize: 14, 
    color: '#666',
    textAlign: 'center',
    marginBottom: 20
  }
});

export default ErrorBoundary;