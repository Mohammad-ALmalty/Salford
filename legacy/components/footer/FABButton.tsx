import React, { useRef, useEffect } from 'react';
import {
  TouchableOpacity,
  View,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors }  from '../../constants/colors';
import { layout } from '../../constants/spacing';
import { MAIN_ROUTES, STACK_ROUTES } from '../../constants/routes';
import RadialMenuItem from './RadialMenuItem';

const { width } = Dimensions.get('window');

type Props = {
  isOpen:   boolean;
  onPress:  () => void;
  onClose:  () => void;
  activeRoute?: string;
};

const RADIUS = 90;

const FABButton = ({ isOpen, onPress, onClose, activeRoute }: Props) => {
  const animation = useRef(new Animated.Value(isOpen ? 1 : 0)).current;
  const navigation = useNavigation<any>();

  useEffect(() => {
    Animated.spring(animation, {
      toValue:         isOpen ? 1 : 0,
      friction:        7,
      tension:         40,
      useNativeDriver: true,
    }).start();
  }, [isOpen]);

  // تطبيق القاعدة الرياضية المطلوبة: θ_rad = (θ_deg - 90) × (π / 180)
  const getTransform = (angle: number) => {
    const rad = (angle - 90) * (Math.PI / 180);

    const translateX = animation.interpolate({
      inputRange:  [0, 1],
      outputRange: [0, RADIUS * Math.cos(rad)],
    });
    const translateY = animation.interpolate({
      inputRange:  [0, 1],
      outputRange: [0, RADIUS * Math.sin(rad)],
    });
    const scale = animation.interpolate({
      inputRange:  [0, 0.8, 1],
      outputRange: [0, 1.1, 1],
    });

    return {
      transform: [
        { translateX },
        { translateY },
        { scale },
      ],
      opacity: animation,
    };
  };

  const handleNavigate = (route: string) => {
    onClose();

    // التحقق من المسار
    const isMainRoute = Object.values(MAIN_ROUTES).includes(route as any);

    if (isMainRoute) {
      navigation.navigate('Main', { screen: route });
    } else {
      navigation.navigate(route);
    }
  };

  const rotate = animation.interpolate({
    inputRange:  [0, 1],
    outputRange: ['0deg', '45deg'],
  });

  const backgroundScale = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
  });

  return (
    <View style={styles.container}>
      
      {/* الدائرة الخلفية الكبيرة */}
      <Animated.View
        style={[
          styles.radialBackground,
          {
            opacity: animation,
            transform: [{ scale: backgroundScale }]
          }
        ]}
      />

      {/* توزيع الأيقونات بناءً على الزاوية (0° في الأعلى) */}
      {/* Home (دائماً نشط باللون الكحلي كما في الصورة) */}
      <RadialMenuItem
        icon="home"
        active={activeRoute === MAIN_ROUTES.HOME}
        onPress={() => handleNavigate(MAIN_ROUTES.HOME)}
        style={getTransform(-90)}
      />
      <RadialMenuItem
        icon="menu"
        active={activeRoute === MAIN_ROUTES.COURSES}
        onPress={() => handleNavigate(MAIN_ROUTES.COURSES)}
        style={getTransform(-45)}
      />
      <RadialMenuItem
        icon="bookmark"
        active={activeRoute === MAIN_ROUTES.SAVED}
        onPress={() => handleNavigate(MAIN_ROUTES.SAVED)}
        style={getTransform(0)}
      />
      <RadialMenuItem
        icon="profile"
        active={activeRoute === MAIN_ROUTES.PROFILE}
        onPress={() => handleNavigate(MAIN_ROUTES.PROFILE)}
        style={getTransform(45)}
      />
      <RadialMenuItem
        icon="settings"
        active={activeRoute === STACK_ROUTES.SETTINGS}
        onPress={() => handleNavigate(STACK_ROUTES.SETTINGS)}
        style={getTransform(90)}
      />

      {/* الزر الرئيسي */}
      <Animated.View style={[styles.fabContainer, { transform: [{ rotate }] }]}>
        <TouchableOpacity
          style={styles.fab}
          onPress={onPress}
          activeOpacity={0.8}
        >
          <View style={styles.iconWrapper}>
            <View style={styles.iconH} />
            <View style={styles.iconV} />
          </View>
        </TouchableOpacity>
      </Animated.View>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 254,
    height: 254,
  },
  radialBackground: {
    position: 'absolute',
    width: 254,
    height: 254,
    borderRadius: 127,
    backgroundColor: '#c3c3c39e',
  },
  fabContainer: {
    width:        84,
    height:       84,
    borderRadius: 42,
    elevation:    10,
    shadowColor:  '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    backgroundColor: '#087E8B',
    zIndex: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fab: {
    width:           84,
    height:          84,
    borderRadius:    42,
    backgroundColor: '#087E8B',
    alignItems:      'center',
    justifyContent:  'center',
  },
  iconWrapper: {
    width:    34,
    height:   34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconH: {
    position:        'absolute',
    width:           28,
    height:          2.5,
    backgroundColor: '#FFFFFF', // تغيير لون علامة + للأبيض ليتناسب مع الخلفية الداكنة
    borderRadius:    2,
  },
  iconV: {
    position:        'absolute',
    width:           2.5,
    height:          28,
    backgroundColor: '#FFFFFF', // تغيير لون علامة + للأبيض ليتناسب مع الخلفية الداكنة
    borderRadius:    2,
  },
});

export default FABButton;
