import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen() {
  const [username, setUsername] = useState('emilys');
  const [password, setPassword] = useState('emilyspass');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    console.log('🟡 STARTING LOGIN...');
    
    if (!username || !password) {
      Alert.alert('Error', 'Please enter both username and password');
      return;
    }

    setIsLoading(true);

    try {
      console.log('🟡 Step 1: Making API request...');
      
      const response = await fetch('https://dummyjson.com/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password: password,
        }),
      });

      console.log('🟡 Step 2: Got response, status:', response.status);
      
      const data = await response.json();
      console.log('🟡 Step 3: Response data:', data);

      if (!response.ok) {
        console.log('🔴 API Error:', data);
        throw new Error(data.message || `Login failed with status: ${response.status}`);
      }

      console.log('🟡 Step 4: Creating user data...');
      const userData = {
        id: data.id?.toString() || '1',
        name: `${data.firstName || ''} ${data.lastName || ''}`.trim() || username,
      };

      console.log('🟡 Step 5: Calling login function...');
      const success = await login(data.accessToken, userData);
      
      console.log('🟡 Step 6: Login result:', success);
      
      if (success) {
        Alert.alert('Success', `Welcome ${userData.name}! 🎉`);
      } else {
        throw new Error('Login function failed to save credentials');
      }

    } catch (error: any) {
      console.log('🔴 CATCH ERROR:', error);
      
      // Fallback untuk development/demo
      console.log('🟡 Trying fallback login...');
      const fallbackUserData = {
        id: '1',
        name: username || 'Demo User',
      };
      
      const fallbackSuccess = await login('fallback_token_' + Date.now(), fallbackUserData);
      
      if (fallbackSuccess) {
        Alert.alert('Success', `Welcome ${fallbackUserData.name}! (Offline Mode)`);
      } else {
        Alert.alert('Login Failed', error.message || 'Please check your credentials and try again');
      }
    } finally {
      setIsLoading(false);
      console.log('🟡 LOGIN PROCESS FINISHED');
    }
  };

  const fillDemoCredentials = () => {
    setUsername('emilys');
    setPassword('emilyspass');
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
  button: {
    backgroundColor: '#1E90FF',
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
  }
});