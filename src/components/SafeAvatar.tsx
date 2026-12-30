import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  StyleProp,
  ImageStyle,
  ViewStyle,
} from 'react-native';
import { theme } from '../theme';

interface SafeAvatarProps {
  uri?: string;
  name: string;
  size: number;
  borderColor?: string;
  borderWidth?: number;
  style?: StyleProp<ViewStyle>;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'K';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const SafeAvatar: React.FC<SafeAvatarProps> = ({
  uri,
  name,
  size,
  borderColor = theme.colors.dustyPink,
  borderWidth = 2,
  style,
}) => {
  const [failed, setFailed] = useState(false);

  const containerStyle: StyleProp<ViewStyle> = [
    styles.container,
    {
      width: size,
      height: size,
      borderRadius: size / 2,
      borderColor,
      borderWidth,
    },
    style,
  ];

  if (!uri || failed) {
    return (
      <View style={containerStyle}>
        <Text
          style={[
            styles.initials,
            { fontSize: Math.max(12, Math.round(size * 0.34)) },
          ]}
          numberOfLines={1}
        >
          {getInitials(name)}
        </Text>
      </View>
    );
  }

  const imgStyle: ImageStyle = {
    width: '100%',
    height: '100%',
    borderRadius: size / 2,
  };

  return (
    <View style={containerStyle}>
      <Image
        source={{ uri }}
        style={imgStyle}
        resizeMode="cover"
        onError={() => setFailed(true)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexShrink: 0,
    backgroundColor: theme.colors.dustyPinkLight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  initials: {
    fontWeight: '800',
    color: theme.colors.dustyPinkDark,
  },
});
