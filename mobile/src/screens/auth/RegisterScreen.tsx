import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {useTranslation} from 'react-i18next';
import {Picker} from '@react-native-picker/picker';
import {AppDispatch, RootState} from '../../store';
import {register} from '../../store/slices/authSlice';
import DeviceInfo from 'react-native-device-info';

const RegisterScreen: React.FC = ({navigation}: any) => {
  const {t, i18n} = useTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const {isLoading} = useSelector((state: RootState) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('IR');
  const [language, setLanguage] = useState(i18n.language);

  const handleRegister = async () => {
    if (!email || !password || !countryCode || !language) {
      Alert.alert(t('common.error'), 'Please fill in all required fields');
      return;
    }

    try {
      const deviceId = await DeviceInfo.getUniqueId();
      await dispatch(
        register({
          email,
          password,
          countryCode,
          language,
          phone: phone || undefined,
          deviceId,
        }),
      ).unwrap();
      // Navigation handled by AppNavigator
    } catch (error: any) {
      Alert.alert(t('common.error'), error.message || 'Registration failed');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{t('auth.register')}</Text>

      <TextInput
        style={styles.input}
        placeholder={t('auth.email')}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />

      <TextInput
        style={styles.input}
        placeholder={t('auth.password')}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Phone (Optional)"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />

      <View style={styles.pickerContainer}>
        <Text style={styles.label}>Country</Text>
        <Picker
          selectedValue={countryCode}
          onValueChange={setCountryCode}
          style={styles.picker}>
          <Picker.Item label="Iran" value="IR" />
          <Picker.Item label="Turkey" value="TR" />
          <Picker.Item label="Saudi Arabia" value="SA" />
          <Picker.Item label="UAE" value="AE" />
          <Picker.Item label="Egypt" value="EG" />
        </Picker>
      </View>

      <View style={styles.pickerContainer}>
        <Text style={styles.label}>Language</Text>
        <Picker
          selectedValue={language}
          onValueChange={setLanguage}
          style={styles.picker}>
          <Picker.Item label="English" value="en" />
          <Picker.Item label="Farsi" value="fa" />
          <Picker.Item label="Turkish" value="tr" />
          <Picker.Item label="Arabic" value="ar" />
        </Picker>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={handleRegister}
        disabled={isLoading}>
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>{t('auth.signUp')}</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.link}
        onPress={() => navigation.navigate('Login')}>
        <Text style={styles.linkText}>{t('auth.alreadyHaveAccount')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#000',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 40,
    marginTop: 40,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    color: '#fff',
    fontSize: 16,
  },
  pickerContainer: {
    marginBottom: 15,
  },
  label: {
    color: '#fff',
    marginBottom: 5,
    fontSize: 14,
  },
  picker: {
    backgroundColor: '#1a1a1a',
    color: '#fff',
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  link: {
    marginTop: 20,
    alignItems: 'center',
    marginBottom: 40,
  },
  linkText: {
    color: '#007AFF',
    fontSize: 14,
  },
});

export default RegisterScreen;

