import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { authAPI } from '../../services/api';

export default function ForgotPasswordScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [otpId, setOtpId] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const handleSendCode = async () => {
    if (!email) {
      Alert.alert('خطأ', 'الرجاء إدخال البريد الإلكتروني');
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.forgotPassword(email);
      setOtpId(response.data.otpId);
      Alert.alert('نجح', `رمز إعادة التعيين: ${response.data.code}`);
      setStep(2);
    } catch (error: any) {
      Alert.alert('خطأ', error.response?.data?.error || 'فشل إرسال رمز إعادة التعيين');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!code || !newPassword || !confirmPassword) {
      Alert.alert('خطأ', 'الرجاء ملء جميع الحقول');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('خطأ', 'كلمة المرور غير متطابقة');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('خطأ', 'كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      return;
    }

    setLoading(true);
    try {
      await authAPI.resetPassword(otpId, code, email, newPassword);
      Alert.alert('نجح', 'تم تغيير كلمة المرور بنجاح', [
        { text: 'حسناً', onPress: () => navigation.navigate('Login') }
      ]);
    } catch (error: any) {
      Alert.alert('خطأ', error.response?.data?.error || 'فشل تغيير كلمة المرور');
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

      <Text style={styles.title}>نسيت كلمة المرور</Text>
      <Text style={styles.subtitle}>
        {step === 1
          ? 'أدخل بريدك الإلكتروني لإعادة تعيين كلمة المرور'
          : 'أدخل الرمز وكلمة المرور الجديدة'}
      </Text>

      {step === 1 ? (
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="البريد الإلكتروني"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor="#999"
          />

          <TouchableOpacity
            style={styles.button}
            onPress={handleSendCode}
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
            placeholder="رمز التحقق"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            maxLength={6}
            placeholderTextColor="#999"
          />

          <TextInput
            style={styles.input}
            placeholder="كلمة المرور الجديدة"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
            placeholderTextColor="#999"
          />

          <TextInput
            style={styles.input}
            placeholder="تأكيد كلمة المرور"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            placeholderTextColor="#999"
          />

          <TouchableOpacity
            style={styles.button}
            onPress={handleResetPassword}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'جاري الحفظ...' : 'تغيير كلمة المرور'}
            </Text>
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
    textAlign: 'right'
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
  }
});
