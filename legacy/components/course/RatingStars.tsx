import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
} from 'react-native';

import { colors }     from '../../constants/colors';
import { typography } from '../../constants/typography';
import { spacing }    from '../../constants/spacing';

// ─── Types ────────────────────────────────────────────────────────────────────

type StarSize =
  | 'xs'   // 10px — داخل الـ badge
  | 'sm'   // 12px — داخل CourseCard من Figma
  | 'md'   // 16px — CourseDetail
  | 'lg';  // 24px — صفحة التقييم

type Props = {
  rating:       number;         // 0 – 5
  maxStars?:    number;         // افتراضي 5
  size?:        StarSize;
  showNumber?:  boolean;        // يعرض الرقم 4.2 بجانب النجوم
  interactive?: boolean;        // المستخدم يختار التقييم
  onRate?:      (rating: number) => void;
};

// ─── Size map ─────────────────────────────────────────────────────────────────

const SIZE: Record<StarSize, {
  star:   number;
  gap:    number;
  font:   number;
}> = {
  xs: { star: 10, gap: 2, font: 10 },
  sm: { star: 12, gap: 3, font: 12 },  // من Figma
  md: { star: 16, gap: 4, font: 14 },
  lg: { star: 24, gap: 6, font: 16 },
};

// ─── Star Shape ───────────────────────────────────────────────────────────────

type StarProps = {
  size:      number;
  fillRatio: number;   // 0 = فارغة, 0.5 = نصف, 1 = ممتلئة
  animated?: boolean;
};

const Star = ({ size, fillRatio, animated = false }: StarProps) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!animated) return;

    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue:         1.35,
        friction:        4,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue:         1,
        friction:        5,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fillRatio]);

  // النجمة مبنية من مثلثين — شكل خماسي مبسط
  const points = getStarPoints(size);

  const isHalf = fillRatio > 0 && fillRatio < 1;
  const isFull = fillRatio === 1;

  return (
    <Animated.View
      style={[
        starStyles.wrapper,
        {
          width:     size,
          height:    size,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      {/* النجمة الفارغة — الخلفية دائماً */}
      <View
        style={[
          starStyles.starBase,
          {
            width:           size,
            height:          size,
            borderColor:     colors.rating.starDark,   // #FAC025
            borderWidth:     size * 0.08,
          },
          getStarStyle(size),
        ]}
      />

      {/* النجمة الممتلئة أو نصف الممتلئة — تجلس فوق الفارغة */}
      {(isFull || isHalf) && (
        <View
          style={[
            starStyles.starFill,
            {
              width:           isHalf ? size * 0.5 : size,
              height:          size,
              backgroundColor: colors.rating.star,     // #FCCB40
            },
            getStarStyle(size),
            isHalf && starStyles.halfClip,
          ]}
        />
      )}
    </Animated.View>
  );
};

// ─── Star geometry helper ─────────────────────────────────────────────────────

const getStarStyle = (size: number) => ({
  position:     'absolute' as const,
  top:          0,
  left:         0,
  borderRadius: size * 0.1,
  transform:    [{ rotate: '35deg' }, { skewX: '-15deg' }],
});

const getStarPoints = (size: number) => size;

// ─── RatingStars Component ────────────────────────────────────────────────────

const RatingStars = ({
  rating,
  maxStars    = 5,
  size        = 'sm',
  showNumber  = false,
  interactive = false,
  onRate,
}: Props) => {
  const [localRating, setLocalRating] = React.useState(rating);
  const [animatedStar, setAnimatedStar] = React.useState<number | null>(null);

  const currentSize = SIZE[size];

  useEffect(() => {
    setLocalRating(rating);
  }, [rating]);

  const handleStarPress = (starIndex: number) => {
    if (!interactive) return;

    const newRating = starIndex + 1;
    setLocalRating(newRating);
    setAnimatedStar(starIndex);
    onRate?.(newRating);

    // reset animated star بعد الـ animation
    setTimeout(() => setAnimatedStar(null), 400);
  };

  const getFillRatio = (starIndex: number): number => {
    const diff = localRating - starIndex;
    if (diff >= 1)   return 1;    // ممتلئة
    if (diff >= 0.5) return 0.5;  // نصف
    return 0;                     // فارغة
  };

  return (
    <View style={styles.container}>

      {/* ── النجوم ── */}
      <View
        style={[
          styles.starsRow,
          { gap: currentSize.gap },
        ]}
      >
        {Array.from({ length: maxStars }, (_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => handleStarPress(i)}
            disabled={!interactive}
            activeOpacity={interactive ? 0.7 : 1}
            hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
          >
            <Star
              size={currentSize.star}
              fillRatio={getFillRatio(i)}
              animated={animatedStar === i}
            />
          </TouchableOpacity>
        ))}
      </View>

      {/* ── الرقم بجانب النجوم ── */}
      {showNumber && (
        <Text
          style={[
            styles.ratingNumber,
            { fontSize: currentSize.font },
          ]}
        >
          {localRating.toFixed(1)}
        </Text>
      )}

    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({

  container: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           spacing.xs,   // 4px بين النجوم والرقم
  },

  starsRow: {
    flexDirection: 'row',
    alignItems:    'center',
  },

  ratingNumber: {
    ...typography.rating,        // Roboto Bold 12px من Figma
    color: colors.rating.text,   // #090D20
  },
});

const starStyles = StyleSheet.create({

  wrapper: {
    position: 'relative',
  },

  starBase: {
    position: 'absolute',
  },

  starFill: {
    position: 'absolute',
    top:      0,
    left:     0,
  },

  halfClip: {
    overflow: 'hidden',
  },
});

export default RatingStars;