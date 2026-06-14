import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { COLORS } from '../theme/colors';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useEffect, useState } from 'react';
import { loginUser } from '../data/apiFunctions';
import { MMKVStorage as AsyncStorage } from '../utils/mmkv';
export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loadingToken, setLoadingToken] = useState(true);

  useEffect(() => {
    const checkToken = async () => {
      try {
        const savedToken = await AsyncStorage.getItem('token');

        if (savedToken) {
          navigation.replace('MainApp');
          return;
        }
      } catch (error) {
        console.log('Token check error:', error);
      } finally {
        setLoadingToken(false);
      }
    };

    checkToken();
  }, [navigation]);

  const handleLogin = async () => {
    try {
      if (!email || !password) {
        alert('Please enter email and password');
        return;
      }

      const response = await loginUser({
        email,
        password,
      });

      if (response?.success) {
        console.log('Login Success:', response);
        await AsyncStorage.setItem('token', response.data.token);
        navigation.replace('MainApp');
      }
    } catch (error) {
      alert(
        error?.response?.data?.message ||
          'Login failed'
      );
    }
  };

  if (loadingToken) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.white} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
        {/* Header */}
        <Animated.View entering={FadeInUp.duration(600)} style={styles.header}>
          <View style={styles.logoBox}>
            <Ionicons
              name="mail-outline"
              size={24}
              color="#000"
            />
          </View>
          <Text style={styles.appName}>Urban Cruise LMS</Text>
          <Text style={styles.appSubtitle}>Lead Management System</Text>
        </Animated.View>

        {/* Form card */}
        <Animated.View
          entering={FadeInDown.duration(600).delay(200)}
          style={styles.card}>
          <Text style={styles.welcomeText}>Welcome back</Text>
          <Text style={styles.signInText}>Sign in to your account</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email address</Text>
            <View style={styles.inputRow}>
              <Ionicons
                name="mail-outline"
                size={24}
                color="#000"
              />
              <TextInput
                style={styles.input}
                placeholder="admin@urbancruise.com"
                placeholderTextColor={COLORS.textTertiary}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputRow}>
              <Ionicons
                name="lock-closed-outline"
                size={24}
                color="#000"
              />
              <TextInput
                style={styles.input}
                placeholder="••••••••••"
                placeholderTextColor={COLORS.textTertiary}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                  size={22}
                  color="#666"
                />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.forgotBtn}>
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.loginBtn} onPress={handleLogin}>
            <Text style={styles.loginBtnText}>Sign In</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
  },
  scroll: {
    flexGrow: 1,
  },
  header: {
    alignItems: 'center',
    paddingTop: wp(20),
    paddingBottom: wp(10),
    paddingHorizontal: wp(6),
  },
  logoBox: {
    width: wp(18),
    height: wp(18),
    borderRadius: wp(4),
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: wp(4),
  },
  logoIcon: {
    fontSize: wp(9),
  },
  appName: {
    fontSize: wp(6),
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: wp(2),
  },
  appSubtitle: {
    fontSize: wp(3.5),
    color: 'rgba(255,255,255,0.7)',
  },
  card: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: wp(8),
    borderTopRightRadius: wp(8),
    paddingHorizontal: wp(6),
    paddingTop: wp(8),
    paddingBottom: wp(10),
  },
  welcomeText: {
    fontSize: wp(5.5),
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: wp(2),
  },
  signInText: {
    fontSize: wp(3.5),
    color: COLORS.textSecondary,
    marginBottom: wp(7),
  },
  inputGroup: {
    marginBottom: wp(4.5),
  },
  label: {
    fontSize: wp(3),
    color: COLORS.textSecondary,
    marginBottom: wp(2),
    fontWeight: '500',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: wp(3),
    paddingHorizontal: wp(3.5),
    paddingVertical: wp(2.5),
    backgroundColor: '#FAFAFA',
  },
  inputIcon: {
    fontSize: wp(2.5),
    marginRight: wp(3),
  },
  input: {
    flex: 1,
    fontSize: wp(3),
    color: COLORS.textPrimary,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginBottom: wp(6),
  },
  forgotText: {
    fontSize: wp(2.5),
    color: COLORS.primary,
    fontWeight: '500',
  },
  loginBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: wp(4),
    paddingVertical: wp(4),
    alignItems: 'center',
    marginBottom: wp(5),
  },
  loginBtnText: {
    color: COLORS.white,
    fontSize: wp(3),
    fontWeight: '600',
  },
  secureNote: {
    textAlign: 'center',
    fontSize: wp(2.5),
    color: COLORS.textTertiary,
  },
});
