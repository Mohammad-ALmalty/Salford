import React from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  Animated,
  View,
} from 'react-native';

// استيراد الـ SVG Components
import HomeIcon      from '../../assets/RadialMenu/Group 1410117284.svg';
import MenuIcon      from '../../assets/RadialMenu/hugeicons_menu-square.svg';
import BookmarkIcon  from '../../assets/solar_bookmark-outline.svg'; // تم التحديث للمسار المطلوب
import ProfileIcon   from '../../assets/RadialMenu/profile.svg';
import SettingsIcon  from '../../assets/RadialMenu/Group.svg';

// استيراد خلفيات الدوائر
import ActiveCircle  from '../../assets/RadialMenu/Ellipse 25344.svg'; // الدائرة الكحلية
import NormalCircle  from '../../assets/RadialMenu/Ellipse 25343.svg'; // الدائرة البيضاء

const ICONS = {
  home:     HomeIcon,
  menu:     MenuIcon,
  bookmark: BookmarkIcon,
  profile:  ProfileIcon,
  settings: SettingsIcon,
};

type Props = {
  icon:     keyof typeof ICONS;
  onPress:  () => void;
  active?:  boolean;
  style?:   any;
  size?:    number; // حجم العنصر بالكامل (الدائرة)
};

const RadialMenuItem = ({ icon, onPress, active, style, size = 62 }: Props) => {
  const IconComponent = ICONS[icon];
  const iconSize = 28;

  // منطق التلوين حسب نوع الأيقونة
  const iconProps: any = { width: iconSize, height: iconSize };
  if (icon === 'home') {
    // زر الهوم دائماً أبيض لأنه بخلفية كحلية
    iconProps.fill = '#fff';
  } else {
    // باقي الأيقونات: خط فقط
    iconProps.fill = 'none';
    iconProps.stroke = active ? '#fff' : '#303030';
    iconProps.strokeWidth = 2;
  }

  return (
    <Animated.View style={[styles.container, { width: size, height: size }, style]}>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        style={[styles.touchable, { width: size, height: size }]}
      >
        {/* الدائرة الخلفية - زر الهوم دائماً كحلي، البقية حسب الحالة */}
        <View style={[styles.backgroundWrapper, { width: size, height: size }]}> 
          {(active || icon === 'home') ? (
            <ActiveCircle width={size} height={size} />
          ) : (
            <NormalCircle width={size} height={size} />
          )}
        </View>

        {/* الأيقونة - توضع فوق الدائرة */}
        <View style={styles.iconWrapper}>
          <IconComponent {...iconProps} />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  touchable: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  backgroundWrapper: {
    position: 'absolute',
    // لضمان وجود ظل خفيف كما في التصميم
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    zIndex: 10, // للتأكد من أنها فوق الدائرة
    alignItems: 'center',
    justifyContent: 'center',
  }
});

export default RadialMenuItem;
