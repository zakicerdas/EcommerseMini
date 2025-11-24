import { useState } from 'react';
import { View, Button, Alert, TextInput, Text } from 'react-native';
import { simplePrompt, isSensorAvailable } from '@sbaiahmed1/react-native-biometrics';
import * as Keychain from 'react-native-keychain';

const SecureLogin = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleLoginManual = async () => {
        if (username === 'user' && password === '1234') {
            await Keychain.setGenericPassword(username, password);
            Alert.alert('Sukses', 'Login berhasil & disimpan untuk Biometrik');
        } else {
            Alert.alert('Gagal', 'Username/Password salah');
        }
    };
    const handleLoginBiometric = async () => {

        const { available } = await isSensorAvailable();
        if (!available) {
            Alert.alert('Maaf', 'Sensor tidak tersedia');
            return;
        }

        const { success } = await simplePrompt(
            'Login Cepat',
        );

        if (success) {
            const credentials = await Keychain.getGenericPassword();
            if (credentials) {
                Alert.alert('Welcome Back!', `Halo ${credentials.username}, Anda berhasil login.`);
            } else {
                Alert.alert('Info', 'Tidak ada data tersimpan. Login manual dulu.');
            }
        }
    };

    return (
        <View style={{ padding: 20, flex: 1, justifyContent: 'center' }}>
            <Text>Username: user, Pass: 1234</Text>
            <TextInput
                placeholder="Username" value={username} onChangeText={setUsername}
                style={{ borderWidth: 1, marginBottom: 10, padding: 8 }}
            />
            <TextInput
                placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry
                style={{ borderWidth: 1, marginBottom: 10, padding: 8 }}
            />

            <Button title="Login Manual" onPress={handleLoginManual} />
            <View style={{ height: 20 }} />
            <Button title="Login dengan Biometrik" onPress={handleLoginBiometric} color="green" />
        </View>
    );
};

export default SecureLogin;