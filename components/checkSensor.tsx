import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { isSensorAvailable } from '@sbaiahmed1/react-native-biometrics';

type SensorInfo = {
    available: boolean;       
    biometryType?: string;     
    error?: string;            
    errorCode?: string;       
}

const CheckSensor = () => {
    const [status, setStatus] = useState('Mengecek Sensor...');

    useEffect(() => {

        const check = async () => {
            const sensorInfo: SensorInfo = await isSensorAvailable();

            if (sensorInfo.available) {
                if (sensorInfo.biometryType === 'FaceID') {
                    setStatus('Face ID Tersedia');
                } else {
                    setStatus('Sensor Biometrik Tersedia');
                }
            } else {
                setStatus('Biometrik Tidak Tersedia');
            }
        };
        check();
    }, []);

    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 18 }}>{status}</Text>
        </View>
    );
};

export default CheckSensor;