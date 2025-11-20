import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from "react-native";
import { useAuth } from "../context/AuthContext";
import SimpleDeepLinkTester from "../components/deepLinkTester";

export default function SettingsScreen() {
  const { logout, user } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      "Logout", 
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Logout", 
          onPress: logout,
          style: "destructive"
        },
      ]
    );
  };

  const showUserInfo = () => {
    Alert.alert(
      'User Information',
      `Name: ${user?.name || 'N/A'}\nEmail: ${user?.email || 'N/A'}`,
      [{ text: 'OK' }]
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Settings</Text>
      
      {/* USER INFO SECTION */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>👤 User Information</Text>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{user?.name || 'Guest User'}</Text>
          <Text style={styles.userEmail}>{user?.email || 'No email'}</Text>
        </View>
        
        <TouchableOpacity 
          style={styles.infoButton}
          onPress={showUserInfo}
        >
          <Text style={styles.infoButtonText}>Show User Details</Text>
        </TouchableOpacity>
      </View>

      {/* DEEP LINK TEST SECTION */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🧪 Deep Link Testing</Text>
        <Text style={styles.sectionDescription}>
          Test deep linking functionality in the app
        </Text>
        <SimpleDeepLinkTester />
      </View>

      {/* APP INFO SECTION */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📱 App Information</Text>
        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>Version: 1.0.0</Text>
          <Text style={styles.appInfoText}>Build: 2024.01</Text>
          <Text style={styles.appInfoText}>Deep Links: Enabled</Text>
        </View>
      </View>

      {/* LOGOUT SECTION */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⚙️ Account Actions</Text>
        
        <TouchableOpacity 
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutButtonText}>🚪 Logout</Text>
        </TouchableOpacity>

        <Text style={styles.logoutNote}>
          Logout will clear all your data and redirect to login screen
        </Text>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#f5f5f5",
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#333",
  },
  section: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#333",
  },
  sectionDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
  },
  userInfo: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
  },
  appInfo: {
    padding: 8,
  },
  appInfoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  infoButton: {
    backgroundColor: "#17a2b8",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  logoutButton: {
    backgroundColor: "#ff4444",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 8,
  },
  infoButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "bold",
  },
  logoutButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  logoutNote: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});