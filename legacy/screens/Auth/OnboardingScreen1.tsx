import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { AUTH_ROUTES, AuthStackParamList } from '../../constants/routes';
import { scaleW, scaleH } from '../../constants/spacing';

type OnboardingNavigationProp = StackNavigationProp<AuthStackParamList, 'Onboarding1'>;

const OnboardingScreen1 = () => {
  const navigation = useNavigation<OnboardingNavigationProp>();

  const handleNext = () => {
    navigation.navigate(AUTH_ROUTES.ONBOARDING_2);
  };

  const handleSkip = () => {
    navigation.replace(AUTH_ROUTES.LOGIN);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F1F1" />

      {/* ── Illustration Card (Top: 25px) ── */}
      <View style={styles.topSection}>
        <View style={styles.imageCard}>
          <Image
            source={require('../../assets/3.png')}
            style={styles.illustration}
            resizeMode="contain"
          />
        </View>
      </View>

      {/* ── Content Section ── */}
      <View style={styles.contentSection}>
        <Text style={styles.titleTop}>Explore a wide range of</Text>
        <Text style={styles.titleMain}>IT Courses</Text>
        <Text style={styles.subtitle}>
          From coding to {"\n"}cybersecurity,we have it all!
        </Text>
      </View>

      {/* ── Footer Section ── */}
      <View style={styles.footer}>
        <TouchableOpacity onPress={handleSkip}>
          <Text style={styles.navText}>Skip</Text>
        </TouchableOpacity>

        {/* Pagination Dots */}
        <View style={styles.pagination}>
          <View style={[styles.dot, { backgroundColor: '#087E8B' }]} />
          <View style={[styles.dot, { backgroundColor: '#DDE2E5' }]} />
          <View style={[styles.dot, { backgroundColor: '#DDE2E5' }]} />
        </View>

        <TouchableOpacity onPress={handleNext}>
          <Text style={styles.navText}>Next</Text>
        </TouchableOpacity>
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
    backgroundColor: '#FCE4D6', // Peach Background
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
    color: '#087E8B', // Teal color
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
  footer: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navText: {
    fontSize: 16,
    fontFamily: 'Montserrat-Medium',
    color: '#1C1C1C',
  },
  pagination: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});

export default OnboardingScreen1;
