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

type OnboardingNavigationProp = StackNavigationProp<AuthStackParamList, 'Onboarding3'>;

const OnboardingScreen3 = () => {
  const navigation = useNavigation<OnboardingNavigationProp>();

  const handleStartLearning = () => {
    navigation.replace(AUTH_ROUTES.LOGIN);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F1F1" />

      {/* ── Illustration Card (Top: 25px) ── */}
      <View style={styles.topSection}>
        <View style={styles.imageCard}>
          <Image
            source={require('../../assets/5.png')}
            style={styles.illustration}
            resizeMode="contain"
          />
        </View>
      </View>

      {/* ── Content Section ── */}
      <View style={styles.contentSection}>
        <Text style={styles.titleTop}>Ready to dive into</Text>
        <Text style={styles.titleMain}>Learning?</Text>
        <Text style={styles.subtitle}>
          Access courses on the go,{"\n"}anytime, from anywhere.
        </Text>

        <View style={styles.buttonWrapper}>
          <Button
            label="Start Learning"
            onPress={handleStartLearning}
            variant="primary"
            fullWidth={false}
            width={180}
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
  topSection: {
    alignItems: 'center',
    marginTop: 25,
    paddingHorizontal: 17,
  },
  imageCard: {
    width: scaleW(355),
    height: scaleH(431),
    backgroundColor: '#C8E6F5', // Light Blue Background
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  illustration: {
    width: '90%',
    height: '90%',
  },
  contentSection: {
    marginTop: 40,
    paddingHorizontal: 20,
  },
  titleTop: {
    fontSize: 24,
    fontFamily: 'Montserrat-Regular',
    color: '#1C1C1C',
    letterSpacing: 0.02,
  },
  titleMain: {
    fontSize: 54,
    fontFamily: 'ClashDisplay-Bold',
    color: '#087E8B',
    marginTop: -5,
  },
  subtitle: {
    fontSize: 18,
    fontFamily: 'Montserrat-Regular',
    color: '#6E6E6E',
    lineHeight: 24,
    marginTop: 10,
    letterSpacing: 0.02,
  },
  buttonWrapper: {
    marginTop: 40,
    width: '100%',
  },
});

export default OnboardingScreen3;
