import { useState, useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';

export interface NetInfoState {
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
  type: string | null;
}

export const useNetInfo = () => {
  const [netInfo, setNetInfo] = useState<NetInfoState>({
    isConnected: null,
    isInternetReachable: null,
    type: null
  });

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setNetInfo({
        isConnected: state.isConnected,
        isInternetReachable: state.isInternetReachable,
        type: state.type
      });
    });

    // Initial check
    NetInfo.fetch().then(state => {
      setNetInfo({
        isConnected: state.isConnected,
        isInternetReachable: state.isInternetReachable,
        type: state.type
      });
    });

    return () => unsubscribe();
  }, []);

  return netInfo;
};