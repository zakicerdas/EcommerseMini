// utils/permission.ts - VERSI FIXED
import { PermissionsAndroid, Platform, Alert } from 'react-native';

// ✅ FIX: Tambah arrow (=>) yang missing
export const requestCameraPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'android') {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'This app needs camera access to take photos',
          buttonPositive: 'OK',
        }
      );
      
      console.log('📸 Camera permission:', granted);
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn('❌ Camera permission error:', err);
      return false;
    }
  }
  // iOS handled by Info.plist
  return true;
};

// ✅ FIX: Juga tambah arrow di sini
export const requestStoragePermission = async (): Promise<boolean> => {
  if (Platform.OS === 'android') {
    try {
      // Untuk Android versi baru (API 33+), pakai READ_MEDIA_IMAGES
      const androidVersion = Platform.Version;
      const isAndroid13OrAbove = typeof androidVersion === 'number' && androidVersion >= 33;
      
      if (isAndroid13OrAbove) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
          {
            title: 'Storage Permission',
            message: 'This app needs storage access to select images',
            buttonPositive: 'OK',
          }
        );
        console.log('📁 Storage permission (Android 13+):', granted);
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } else {
        // Untuk Android versi lama
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
          {
            title: 'Storage Permission', 
            message: 'This app needs storage access to select images',
            buttonPositive: 'OK',
          }
        );
        console.log('📁 Storage permission (Android <13):', granted);
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      }
    } catch (err) {
      console.warn('❌ Storage permission error:', err);
      return false;
    }
  }
  // iOS handled by Info.plist  
  return true;
};