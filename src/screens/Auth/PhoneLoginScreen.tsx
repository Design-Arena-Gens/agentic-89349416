import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { AuthContext } from '../../context/AuthContext';
import { authAPI } from '../../services/api';

export default function PhoneLoginScreen({ navigation }: any) {
  const [phone, setPhone] = useState('');
  const [otpId, setOtpId] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);

  const handleSendOTP = async () => {
    if (!phone) {
      Alert.alert('خطأ', 'الرجاء إدخال رقم الهاتف');
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.sendOTP(phone);
      setOtpId(response.data.otpId);
      Alert.alert('نجح', `تم إرسال رمز التحقق: ${response.data.code}`);
      setStep(2);
    } catch (error: any) {
      Alert.alert('خطأ', error.response?.data?.error || 'فشل إرسال رمز التحقق');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!code) {
      Alert.alert('خطأ', 'الرجاء إدخال رمز التحقق');
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.verifyOTP(otpId, code, phone);
      await login(response.data.token, response.data.user);
    } catch (error: any) {
      Alert.alert('خطأ', error.response?.data?.error || 'رمز التحقق غير صحيح');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => step === 1 ? navigation.goBack() : setStep(1)}
      >
        <Text style={styles.backText}>← رجوع</Text>
      </TouchableOpacity>

      <Text style={styles.title}>تسجيل الدخول برقم الهاتف</Text>
      <Text style={styles.subtitle}>
        {step === 1
          ? 'سنرسل لك رمز التحقق عبر رسالة SMS'
          : 'أدخل رمز التحقق المرسل إلى هاتفك'}
      </Text>

      {step === 1 ? (
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="رقم الهاتف (05xxxxxxxx)"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholderTextColor="#999"
          />

          <TouchableOpacity
            style={styles.button}
            onPress={handleSendOTP}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'جاري الإرسال...' : 'إرسال رمز التحقق'}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="رمز التحقق (6 أرقام)"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            maxLength={6}
            placeholderTextColor="#999"
          />

          <TouchableOpacity
            style={styles.button}
            onPress={handleVerifyOTP}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'جاري التحقق...' : 'تأكيد'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleSendOTP}>
            <Text style={styles.link}>إعادة إرسال الرمز</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20
  },
  backButton: {
    alignSelf: 'flex-start',
    marginTop: 40,
    marginBottom: 20
  },
  backText: {
    color: '#FF6B35',
    fontSize: 16,
    fontWeight: 'bold'
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'right'
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
    textAlign: 'right'
  },
  form: {
    width: '100%'
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    fontSize: 16,
    textAlign: 'center'
  },
  button: {
    backgroundColor: '#FF6B35',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    marginBottom: 15
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold'
  },
  link: {
    color: '#FF6B35',
    textAlign: 'center',
    fontSize: 14
  }
});
