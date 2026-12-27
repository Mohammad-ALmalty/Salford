// src/screens/Auth/WelcomeScreen.tsx

import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import Button from '../../components/common/Button';
import { AUTH_ROUTES, AuthStackParamList } from '../../constants/routes';
import { scaleW, scaleH } from '../../constants/spacing';

type WelcomeScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'Welcome'>;

const WelcomeScreen = () => {
  const navigation = useNavigation<WelcomeScreenNavigationProp>();

  const handleGetStarted = () => {
    navigation.navigate(AUTH_ROUTES.ONBOARDING_1);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F1F1" />
      
      {/* ── Illustration Section (Top: 25px) ── */}
      <View style={styles.illustrationContainer}>
        <View style={styles.imageWrapper}>
          <Image
            source={require('../../assets/2.png')}
            style={styles.illustration}
            resizeMode="contain"
          />
        </View>
      </View>

      {/* ── Content Section (Top: 506px, Left: 20px) ── */}
      <View style={styles.contentContainer}>
        <View style={styles.textGroup}>
          <View style={styles.welcomeHeading}>
            <Text style={styles.welcomeText}>Welcome to</Text>
            <Text style={styles.brandText}>SALFORD</Text>
          </View>

          <Text style={styles.subtitle}>
            Unlock the best IT courses for your career growth.
          </Text>
        </View>

        <View style={styles.buttonWrapper}>
          <Button
            label="Get Started"
            onPress={handleGetStarted}
            variant="primary"
            fullWidth={false}
            width={160}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F1F1',
  },
  illustrationContainer: {
    alignItems: 'center',
    marginTop: 25, // top: 25px
  },
  imageWrapper: {
    width: scaleW(355),  // width: 355px
    height: scaleH(431), // height: 431px
    backgroundColor: '#40DBD5',
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  illustration: {
    width: '100%',
    height: '100%',
  },
  contentContainer: {
    position: 'absolute',
    top: 540, // تم تحريكها للأسفل (كانت 506)
    left: 20,  // left: 20px
    width: 302, // width: 302px
    height: 244, // height: 244px
    justifyContent: 'space-between', // يوزع الـ Text Group والـ Button بمسافة Gap
  },
  textGroup: {
    gap: 12, // gap: 12px (Frame 1410117073)
  },
  welcomeHeading: {
    // Gap 0 or minimal as per "Welcome to SALFORD" block
  },
  welcomeText: {
    fontSize: 28,
    fontFamily: 'ClashDisplay-Regular',
    color: '#1C1C1C',
    lineHeight: 28, // 100%
    letterSpacing: scaleW(28 * 0.02), // 0.02em
  },
  brandText: {
    fontSize: 54, // Bold and large as in Image
    fontFamily: 'ClashDisplay-Bold',
    color: '#087E8B',
    marginTop: -5,
  },
  subtitle: {
    width: 302,
    fontSize: 20,
    fontFamily: 'Montserrat-Medium',
    color: '#6E6E6E',
    lineHeight: 24,
    letterSpacing: scaleW(20 * 0.02),
  },
  buttonWrapper: {
    // يضمن أن الزر يبتعد بمسافة 40px عن النصوص إذا زاد المحتوى
    marginTop: 40,
  },
});

export default WelcomeScreen;
