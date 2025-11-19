import { Linking } from 'react-native';
import { NavigationContainerRef } from '@react-navigation/native';

let navigationRef: NavigationContainerRef<any>;

export function setNavigationRef(ref: NavigationContainerRef<any>) {
  navigationRef = ref;
}

export function initializeDeepLinking() {

  const handleInitialURL = async () => {
    try {
      const initialURL = await Linking.getInitialURL();
      if (initialURL) {
        console.log('App opened with URL:', initialURL);
        handleDeepLink(initialURL);
      }
    } catch (error) {
      console.error('Failed to get initial URL:', error);
    }
  };

  const linkingEventListener = Linking.addEventListener('url', ({ url }) => {
    console.log('URL received:', url);
    handleDeepLink(url);
  });

  handleInitialURL();

  return () => {
    linkingEventListener.remove();
  };
}

function handleDeepLink(url: string) {
  if (!navigationRef) {
    console.warn('Navigation ref not set');
    return;
  }

  console.log('Handling deep link:', url);
}