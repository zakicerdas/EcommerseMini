// screens/home/AddProductScreen.tsx - VERSI SIMPLE
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Image,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { useNavigation } from '@react-navigation/native';
import LocalProductHelper from '../../utils/LocalProductHelper';

export default function AddProductScreen() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [productImages, setProductImages] = useState<string[]>([]);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const pickImagesFromGallery = () => {
    console.log('🔄 Opening gallery...');
    
    launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: 5,
      quality: 0.7,
      maxWidth: 800,
      maxHeight: 800,
    }, (response) => {
      console.log('📸 Gallery response:', response);
      
      if (response.didCancel) {
        console.log('User cancelled gallery');
        return;
      }
      
      if (response.errorCode) {
        console.error('Gallery error:', response.errorMessage);
        Alert.alert('Error', `Cannot access gallery: ${response.errorMessage}`);
        return;
      }
      
      if (response.assets && response.assets.length > 0) {
        const newImageUris = response.assets
          .map(asset => asset.uri)
          .filter((uri): uri is string => uri !== undefined);
        
        const updatedImages = [...productImages, ...newImageUris].slice(0, 5);
        setProductImages(updatedImages);
        
        console.log('✅ Images added:', updatedImages.length);
      }
    });
  };

  const takePhoto = () => {
    console.log('📷 Opening camera...');
    
    launchCamera({
      mediaType: 'photo',
      quality: 0.7,
      maxWidth: 800,
      maxHeight: 800,
      saveToPhotos: true,
    }, (response) => {
      console.log('📸 Camera response:', response);
      
      if (response.didCancel) {
        console.log('User cancelled camera');
        return;
      }
      
      if (response.errorCode) {
        console.error('Camera error:', response.errorMessage);
        Alert.alert('Error', `Cannot access camera: ${response.errorMessage}`);
        return;
      }
      
      if (response.assets && response.assets[0]?.uri) {
        const newImageUri = response.assets[0].uri;
        const updatedImages = [...productImages, newImageUri].slice(0, 5);
        setProductImages(updatedImages);
        
        console.log('✅ Photo added');
      }
    });
  };

  const removeImage = (index: number) => {
    const updatedImages = productImages.filter((_, i) => i !== index);
    setProductImages(updatedImages);
  };

  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.description.trim() || 
        !formData.price.trim() || !formData.category.trim()) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    if (productImages.length === 0) {
      Alert.alert('Error', 'Please add at least one product image');
      return;
    }

    if (isNaN(parseFloat(formData.price)) || parseFloat(formData.price) <= 0) {
      Alert.alert('Error', 'Please enter a valid price');
      return;
    }

    setLoading(true);

    try {
      const newProduct = LocalProductHelper.createProductObject({
        title: formData.title,
        description: formData.description,
        price: parseFloat(formData.price),
        category: formData.category,
        images: productImages,
      });

      await LocalProductHelper.saveNewProduct(newProduct);
      
      Alert.alert(
        'Success!', 
        'Product added successfully!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          }
        ]
      );

    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Add New Product</Text>

      {/* Product Images */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Product Images</Text>
        <Text style={styles.sectionSubtitle}>
          Selected: {productImages.length}/5
        </Text>
        
        <View style={styles.imageButtonsRow}>
          <TouchableOpacity 
            style={styles.imageButton}
            onPress={takePhoto}
          >
            <Text style={styles.imageButtonIcon}>📸</Text>
            <Text style={styles.imageButtonText}>Camera</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.imageButton}
            onPress={pickImagesFromGallery}
          >
            <Text style={styles.imageButtonIcon}>🖼️</Text>
            <Text style={styles.imageButtonText}>Gallery</Text>
          </TouchableOpacity>
        </View>

        {productImages.length > 0 && (
          <ScrollView horizontal style={styles.imagesScrollView}>
            <View style={styles.imagesContainer}>
              {productImages.map((imageUri, index) => (
                <View key={index} style={styles.imagePreviewWrapper}>
                  <Image 
                    source={{ uri: imageUri }} 
                    style={styles.imagePreview}
                  />
                  <TouchableOpacity 
                    style={styles.removeImageButton}
                    onPress={() => removeImage(index)}
                  >
                    <Text style={styles.removeImageText}>×</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </ScrollView>
        )}

        {productImages.length === 0 && (
          <View style={styles.noImagesContainer}>
            <Text style={styles.noImagesText}>No images selected yet</Text>
          </View>
        )}
      </View>

      {/* Product Form */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Product Information</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Product Title *"
          value={formData.title}
          onChangeText={(text) => handleInputChange('title', text)}
        />
        
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Product Description *"
          value={formData.description}
          onChangeText={(text) => handleInputChange('description', text)}
          multiline
          numberOfLines={3}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Price *"
          value={formData.price}
          onChangeText={(text) => handleInputChange('price', text)}
          keyboardType="numeric"
        />
        
        <TextInput
          style={styles.input}
          placeholder="Category *"
          value={formData.category}
          onChangeText={(text) => handleInputChange('category', text)}
        />
      </View>

      {/* Submit Button */}
      <TouchableOpacity 
        style={[
          styles.submitButton,
          (loading || productImages.length === 0) && styles.submitButtonDisabled
        ]}
        onPress={handleSubmit}
        disabled={loading || productImages.length === 0}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.submitButtonText}>
            Add Product
          </Text>
        )}
      </TouchableOpacity>

      <View style={styles.spacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
    color: '#333',
  },
  section: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#333',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  imageButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  imageButton: {
    flex: 1,
    backgroundColor: '#f8f8f8',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  imageButtonIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  imageButtonText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  imagesScrollView: {
    marginHorizontal: -5,
  },
  imagesContainer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 5,
  },
  imagePreviewWrapper: {
    position: 'relative',
  },
  imagePreview: {
    width: 100,
    height: 100,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  removeImageButton: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#ff6b6b',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeImageText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  noImagesContainer: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  noImagesText: {
    color: '#999',
    fontSize: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: 'white',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#1E90FF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  spacer: {
    height: 20,
  },
});