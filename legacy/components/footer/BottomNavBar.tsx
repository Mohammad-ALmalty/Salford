import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Platform,
  TouchableWithoutFeedback,
  Dimensions,
} from 'react-native';
import FABButton  from './FABButton';
import { useRoute } from '@react-navigation/native';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

const BottomNavBar = () => {
  const route = useRoute();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const activeRoute = route.name;

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const handleClose = () => setIsMenuOpen(false);

  return (
    <View 
      style={[
        styles.wrapper, 
        isMenuOpen && styles.wrapperFull
      ]}
      pointerEvents="box-none"
    >
      {/* Overlay يظهر فقط عند فتح القائمة ليسمح بإغلاقها عند الضغط في أي مكان */}
      {isMenuOpen && (
        <TouchableWithoutFeedback onPress={handleClose}>
          <View style={styles.overlay} />
        </TouchableWithoutFeedback>
      )}

      {/* عرض الـ Radial Menu (FAB) فقط في المنتصف */}
      <View style={styles.fabWrapper}>
        <FABButton
          isOpen={isMenuOpen}
          onPress={toggleMenu}
          onClose={handleClose}
          activeRoute={activeRoute}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 0,
    width: SCREEN_WIDTH,
    alignItems: 'center',
    zIndex: 1000,
    // لا يوجد خلفية هنا ليكون الزر طافياً
  },
  wrapperFull: {
    height: SCREEN_HEIGHT,
    justifyContent: 'flex-end',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.1)', // تعتيم خفيف جداً عند الفتح
  },
  fabWrapper: {
    marginBottom: -60, // نفس المقاسات التي بشاشة Details
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default BottomNavBar;
