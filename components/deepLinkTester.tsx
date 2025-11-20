import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { testDeepLinks } from '../utils/DeepLinkHelper';

export default function SimpleDeepLinkTester() {
  const customSchemeLinks = [
    { 
      name: '🏠 Home (App)', 
      action: () => testDeepLinks.home(),
      url: 'ecommerceapp://home'
    },
    { 
      name: '📱 Product 1 (App)', 
      action: () => testDeepLinks.product(1),
      url: 'ecommerceapp://produk/1'
    },
    { 
      name: '📱 Product 15 (App)', 
      action: () => testDeepLinks.product(15),
      url: 'ecommerceapp://produk/15'
    },
    { 
      name: '👤 Profile (App)', 
      action: () => testDeepLinks.profile(),
      url: 'ecommerceapp://profil'
    },
  ];

  const universalLinks = [
    { 
      name: '🌐 Home (Web)', 
      action: () => testDeepLinks.homeWeb(),
      url: 'https://ecommerceapp.com/home'
    },
    { 
      name: '🌐 Product 1 (Web)', 
      action: () => testDeepLinks.productWeb(1),
      url: 'https://ecommerceapp.com/produk/1'
    },
    { 
      name: '🌐 Product 15 (Web)', 
      action: () => testDeepLinks.productWeb(15),
      url: 'https://ecommerceapp.com/produk/15'
    },
    { 
      name: '🌐 Profile (Web)', 
      action: () => testDeepLinks.profileWeb(),
      url: 'https://ecommerceapp.com/profil'
    },
  ];

  const handleTestLink = (link: typeof customSchemeLinks[0]) => {
    Alert.alert(
      'Test Deep Link',
      `URL: ${link.url}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Open', 
          onPress: link.action
        },
      ]
    );
  };

  const showDeepLinkInfo = () => {
    Alert.alert(
      'Deep Link Information',
      `Available Links:\n\n📱 Custom Scheme:\n• ecommerceapp://home\n• ecommerceapp://produk/{id}\n• ecommerceapp://profil\n\n🌐 Universal Links:\n• https://ecommerceapp.com/home\n• https://ecommerceapp.com/produk/{id}\n• https://ecommerceapp.com/profil`,
      [{ text: 'OK' }]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      
      <TouchableOpacity style={styles.infoButton} onPress={showDeepLinkInfo}>
        <Text style={styles.infoButtonText}>ℹ️ Deep Link Info</Text>
      </TouchableOpacity>
        <Text style={styles.sectionTitle}>📱 Custom Scheme Links</Text>
      <Text style={styles.sectionDescription}>ecommerceapp://</Text>
      
      {customSchemeLinks.map((link, index) => (
        <TouchableOpacity
          key={index}
          style={styles.customButton}
          onPress={() => handleTestLink(link)}
        >
          <Text style={styles.linkName}>{link.name}</Text>
          <Text style={styles.linkUrl}>{link.url}</Text>
        </TouchableOpacity>
      ))}
      <Text style={styles.sectionTitle}>🌐 Universal Links</Text>
      <Text style={styles.sectionDescription}>https://ecommerceapp.com</Text>
      
      {universalLinks.map((link, index) => (
        <TouchableOpacity
          key={index}
          style={styles.universalButton}
          onPress={() => handleTestLink(link)}
        >
          <Text style={styles.linkName}>{link.name}</Text>
          <Text style={styles.linkUrl}>{link.url}</Text>
        </TouchableOpacity>
      ))}

      <View style={styles.instructions}>
        <Text style={styles.instructionsTitle}>Testing Notes:</Text>
        
        <View style={styles.instructionItem}>
          <Text style={styles.instructionBullet}>•</Text>
          <Text style={styles.instructionText}>
            <Text style={styles.bold}>Custom Scheme:</Text> Only works if app installed
          </Text>
        </View>
        
        <View style={styles.instructionItem}>
          <Text style={styles.instructionBullet}>•</Text>
          <Text style={styles.instructionText}>
            <Text style={styles.bold}>Universal Links:</Text> Opens app if installed, otherwise opens website
          </Text>
        </View>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  infoButton: {
    backgroundColor: '#6c757d',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  infoButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 16,
    color: '#333',
  },
  sectionDescription: {
    fontSize: 12,
    color: '#666',
    marginBottom: 12,
    fontStyle: 'italic',
  },
  customButton: {
    backgroundColor: '#1E90FF',
    padding: 14,
    borderRadius: 8,
    marginBottom: 8,
  },
  universalButton: {
    backgroundColor: '#28a745',
    padding: 14,
    borderRadius: 8,
    marginBottom: 8,
  },
  linkName: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  linkUrl: {
    color: 'white',
    fontSize: 11,
    opacity: 0.8,
    fontFamily: 'monospace',
  },
  instructions: {
    marginTop: 20,
    padding: 12,
    backgroundColor: '#e8f4fd',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#1E90FF',
  },
  instructionsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1E90FF',
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  instructionBullet: {
    fontSize: 14,
    color: '#1E90FF',
    marginRight: 8,
    fontWeight: 'bold',
  },
  instructionText: {
    fontSize: 12,
    color: '#666',
    flex: 1,
    lineHeight: 16,
  },
  bold: {
    fontWeight: 'bold',
    color: '#333',
  },
});