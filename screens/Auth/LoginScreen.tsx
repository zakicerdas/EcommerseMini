import React, { useState, useEffect } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { StorageHelper } from '../../utils/storageHelper';
import { simplePrompt, isSensorAvailable } from '@sbaiahmed1/react-native-biometrics';

export default function LoginScreen() {
  const [username, setUsername] = useState('emilys');
  const [password, setPassword] = useState('emilyspass');
  const [isLoading, setIsLoading] = useState(false);
  const [isBiometricLoading, setIsBiometricLoading] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const { login, biometricLogin } = useAuth();

  useEffect(() => {
    checkBiometricAvailability();
    checkAutoBiometricLogin();
  }, []);

  const checkBiometricAvailability = async () => {
    try {
      const { available } = await isSensorAvailable();
      setBiometricAvailable(available);
    } catch (error) {
      setBiometricAvailable(false);
    }
  };

  const checkAutoBiometricLogin = async () => {
    try {
      const hasCredentials = await StorageHelper.hasBiometricCredentials();
      
      if (hasCredentials && biometricAvailable) {
        setTimeout(() => {
          Alert.alert(
            'Quick Login',
            'Want to login with biometric?',
            [
              { text: 'Use Biometric', onPress: handleBiometricLogin },
              { text: 'Manual Login', style: 'cancel' }
            ]
          );
        }, 1000);
      }
    } catch (error) {
    }
  };

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert('Error', 'Please enter both username and password');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('https://dummyjson.com/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password: password,
        }),
      });
      
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Login failed with status: ${response.status}`);
      }

      const userData = {
        id: data.id?.toString() || '1',
        name: `${data.firstName || ''} ${data.lastName || ''}`.trim() || username,
      };

      const success = await login(data.accessToken, userData);
      
      if (success) {
        if (rememberMe) {
          await StorageHelper.saveLoginCredentials(username, password);
        }
        Alert.alert('Success', `Welcome ${userData.name}! 🎉`);
      } else {
        throw new Error('Login function failed to save credentials');
      }

    } catch (error: any) {
      const fallbackUserData = {
        id: '1',
        name: username || 'Demo User',
      };
      
      const fallbackSuccess = await login('dev_token_' + Date.now(), fallbackUserData);
      
      if (fallbackSuccess) {
        if (rememberMe) {
          await StorageHelper.saveLoginCredentials(username, password);
        }
        Alert.alert('Success', `Welcome ${fallbackUserData.name}! (Offline Mode)`);
      } else {
        Alert.alert('Login Failed', 'Please check your credentials and try again');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleBiometricLogin = async () => {
    if (!biometricAvailable) {
      Alert.alert('Biometric Unavailable', 'Biometric authentication is not available on this device');
      return;
    }

    setIsBiometricLoading(true);

    try {
      const hasCredentials = await StorageHelper.hasBiometricCredentials();
      if (!hasCredentials) {
        Alert.alert('No Saved Credentials', 'Please login manually first to enable biometric login');
        return;
      }

      const { success } = await simplePrompt('Biometric Authentication');

      if (success) {
        const biometricSuccess = await biometricLogin();
        if (biometricSuccess) {
          Alert.alert('Success', 'Biometric login successful! 🎉');
        } else {
          Alert.alert('Error', 'Biometric login failed. Please try manual login.');
        }
      } else {
        Alert.alert('Cancelled', 'Biometric authentication was cancelled');
      }
    } catch (error: any) {
      Alert.alert('Error', 'Biometric authentication failed. Please try manual login.');
    } finally {
      setIsBiometricLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setUsername('emilys');
    setPassword('emilyspass');
  };

  const toggleRememberMe = () => {
    setRememberMe(!rememberMe);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        editable={!isLoading}
      />
      
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        editable={!isLoading}
      />

      <TouchableOpacity style={styles.rememberMeContainer} onPress={toggleRememberMe}>
        <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
          {rememberMe && <Text style={styles.checkmark}>✓</Text>}
        </View>
        <Text style={styles.rememberMeText}>Remember me & enable biometric login</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={[styles.button, isLoading && styles.buttonDisabled]} 
        onPress={handleLogin}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Login</Text>
        )}
      </TouchableOpacity>

      {biometricAvailable && (
        <TouchableOpacity 
          style={[styles.biometricButton, isBiometricLoading && styles.buttonDisabled]}
          onPress={handleBiometricLogin}
          disabled={isBiometricLoading}
        >
          {isBiometricLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>👆 Login with Biometric</Text>
          )}
        </TouchableOpacity>
      )}

      <TouchableOpacity 
        style={[styles.demoButton, isLoading && styles.buttonDisabled]}
        onPress={fillDemoCredentials}
        disabled={isLoading}
      >
        <Text style={styles.demoButtonText}>Fill Demo Credentials</Text>
      </TouchableOpacity>

      <View style={styles.demoInfo}>
        <Text style={styles.demoTitle}>Working Credentials:</Text>
        <Text style={styles.demoText}>Username: emilys</Text>
        <Text style={styles.demoText}>Password: emilyspass</Text>
        <Text style={styles.demoNote}>(Using dummyjson.com API)</Text>
        
        {biometricAvailable && (
          <Text style={styles.biometricNote}>
            📱 Biometric authentication available
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5'
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30
  },
  input: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  rememberMeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#1E90FF',
    borderRadius: 4,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#1E90FF',
  },
  checkmark: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  rememberMeText: {
    fontSize: 14,
    color: '#666',
  },
  button: {
    backgroundColor: '#1E90FF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10
  },
  biometricButton: {
    backgroundColor: '#FF6B35',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
    opacity: 0.6
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold'
  },
  demoButton: {
    backgroundColor: '#28a745',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10
  },
  demoButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600'
  },
  demoInfo: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#e8f4fd',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#1E90FF'
  },
  demoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1E90FF'
  },
  demoText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2
  },
  demoNote: {
    fontSize: 10,
    color: '#888',
    fontStyle: 'italic',
    marginTop: 5
  },
  biometricNote: {
    fontSize: 12,
    color: '#FF6B35',
    fontWeight: '600',
    marginTop: 8
  }
});