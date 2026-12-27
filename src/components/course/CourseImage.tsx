import React, { useState } from 'react';
import { Image, ImageStyle, StyleProp } from 'react-native';
import { FALLBACK_IMAGE, resolveImage } from '../../utils/media';

const CourseImage = ({ uri, style }: { uri?: string; style: StyleProp<ImageStyle> }) => {
  const [failedUri, setFailedUri] = useState<string>();
  return (
    <Image
      source={uri === failedUri ? FALLBACK_IMAGE : resolveImage(uri)}
      style={style}
      resizeMode="cover"
      onError={() => setFailedUri(uri)}
    />
  );
};

export default CourseImage;
