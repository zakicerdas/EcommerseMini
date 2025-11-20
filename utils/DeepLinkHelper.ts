import { Linking, Alert, Platform } from 'react-native';

export const openDeepLink = async (url: string) => {
  try {
    const canOpen = await Linking.canOpenURL(url);
    
    if (canOpen) {
      await Linking.openURL(url);
      console.log('✅ Deep link opened:', url);
      return true;
    } else {
      Alert.alert('Error', `Cannot open: ${url}`);
      return false;
    }
  } catch (error) {
    console.error('❌ Deep link error:', error);
    Alert.alert('Error', 'Failed to open link');
    return false;
  }
};


export const testDeepLinks = {

  home: () => openDeepLink('ecommerceapp://home'),
  product: (id: number) => openDeepLink(`ecommerceapp://produk/${id}`),
  profile: () => openDeepLink('ecommerceapp://profil'),
  cart: () => openDeepLink('ecommerceapp://keranjang'),
  favorites: () => openDeepLink('ecommerceapp://favorit'),

  homeWeb: () => openDeepLink('https://ecommerceapp.com/home'),
  productWeb: (id: number) => openDeepLink(`https://ecommerceapp.com/produk/${id}`),
  profileWeb: () => openDeepLink('https://ecommerceapp.com/profil'),
  cartWeb: () => openDeepLink('https://ecommerceapp.com/keranjang'),
};

export const setupDeepLinkListener = (callback?: (url: string) => void) => {
  Linking.getInitialURL().then(url => {
    if (url && callback) {
      console.log('🚀 App opened with URL:', url);
      callback(url);
    }
  });

  const subscription = Linking.addEventListener('url', ({ url }) => {
    console.log('🔄 App received URL:', url);
    if (callback) callback(url);
  });

  return () => subscription.remove();
};

export const checkUniversalLinksSupport = async () => {
  if (Platform.OS === 'ios') {
    return true;
  } else if (Platform.OS === 'android') {
    return true;
  }
  return false;
};
export const convertToUniversalLink = (customUrl: string): string => {
  return customUrl.replace('ecommerceapp://', 'https://ecommerceapp.com/');
};

export const convertToCustomScheme = (universalUrl: string): string => {
  return universalUrl.replace('https://ecommerceapp.com/', 'ecommerceapp://');
};