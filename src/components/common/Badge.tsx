import React, { useRef, useEffect } from 'react';
import {

  Text,
  StyleSheet,
  Animated,
} from 'react-native';

import { colors }     from '../../constants/colors';
import { typography } from '../../constants/typography';
import { spacing, radius } from '../../constants/spacing';

// ─── Types ────────────────────────────────────────────────────────────────────

type BadgeVariant =
  | 'price'       // $250 — داخل الكارد من Figma
  | 'count'       // عدد الإشعارات أو الدروس
  | 'status'      // Free / Pro / New
  | 'category'    // UI/UX · Development · Design
  | 'rating';     // 4.2 ★

type BadgeSize =
  | 'sm'   // 20px height
  | 'md'   // 31px height — من Figma (Frame 1410117082)
  | 'lg';  // 40px height

type Props = {
  label:     string | number;
  variant?:  BadgeVariant;
  size?:     BadgeSize;
  pulse?:    boolean;   // animation نبض للـ count badge
  dot?:      boolean;   // نقطة صغيرة بدلاً من رقم
};

// ─── Size map ─────────────────────────────────────────────────────────────────

const SIZE: Record<BadgeSize, {
  height:     number;
  paddingH:   number;
  fontSize:   number;
  minWidth:   number;
}> = {
  sm: { height: 20, paddingH: spacing.sm,  fontSize: 10, minWidth: 20 },
  md: { height: 31, paddingH: spacing.lg,  fontSize: 12, minWidth: 63 },  // من Figma
  lg: { height: 40, paddingH: spacing.xl,  fontSize: 14, minWidth: 80 },
};

// ─── Variant map ──────────────────────────────────────────────────────────────

const VARIANT: Record<BadgeVariant, {
  background: string;
  text:       string;
  border?:    string;
}> = {
  price: {
    background: colors.background.secondary,  // #FFFFFF — من Figma
    text:       colors.card.priceText,        // #1C1C1C
  },
  count: {
    background: colors.status.error,          // أحمر للإشعارات
    text:       colors.text.inverse,          // #FFFFFF
  },
  status: {
    background: colors.primary,              // #087E8B
    text:       colors.text.inverse,
  },
  category: {
    background: colors.background.tertiary,  // #F5F5F5
    text:       colors.text.secondary,       // #303030
    border:     colors.border.light,
  },
  rating: {
    background: colors.rating.star,          // #FCCB40
    text:       colors.text.primary,         // #1B1B1B
  },
};

// ─── Component ────────────────────────────────────────────────────────────────

const Badge = ({
  label,
  variant = 'price',
  size    = 'md',
  pulse   = false,
  dot     = false,
}: Props) => {
  const scaleAnim   = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  // pulse animation — للـ count badge مثل الإشعارات
  useEffect(() => {
    if (!pulse) return;

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue:         1.15,
            duration:        600,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue:         0.8,
            duration:        600,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue:         1,
            duration:        600,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue:         1,
            duration:        600,
            useNativeDriver: true,
          }),
        ]),
      ])
    );

    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [pulse, scaleAnim, opacityAnim]);

  const currentVariant = VARIANT[variant];
  const currentSize    = SIZE[size];

  // ── Dot mode — نقطة صغيرة فقط بدون نص
  if (dot) {
    return (
      <Animated.View
        style={[
          styles.dot,
          { backgroundColor: currentVariant.background },
          pulse && { transform: [{ scale: scaleAnim }], opacity: opacityAnim },
        ]}
      />
    );
  }

  return (
    <Animated.View
      style={[
        styles.badge,
        {
          height:           currentSize.height,
          minWidth:         currentSize.minWidth,
          paddingHorizontal: currentSize.paddingH,
          backgroundColor:  currentVariant.background,
          borderWidth:      currentVariant.border ? 1 : 0,
          borderColor:      currentVariant.border,
        },
        pulse && {
          transform: [{ scale: scaleAnim }],
          opacity:   opacityAnim,
        },
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            fontSize: currentSize.fontSize,
            color:    currentVariant.text,
          },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Animated.View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({

  badge: {
    alignSelf:      'flex-start',
    borderRadius:   radius.xxl,       // 30px — pill shape من Figma
    alignItems:     'center',
    justifyContent: 'center',
  },

  label: {
    ...typography.price,
    textAlign:  'center',
  },

  // Dot mode
  dot: {
    width:        8,
    height:       8,
    borderRadius: 4,
  },
});

export default Badge;