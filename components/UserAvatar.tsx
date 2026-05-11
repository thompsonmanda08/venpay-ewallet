import React, { useState } from 'react';
import { Image, ImageStyle, Text, View, ViewStyle } from 'react-native';

import { cn } from '@/lib/utils';
import { useTheme } from '@/components/providers/theme-provider';

interface UserAvatarProps {
  name?: string;
  imageUrl?: string;
  size?: number;
  className?: string;
  ringClassName?: string;
}

const getInitials = (name?: string) => {
  if (!name) return '·';
  return name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
};

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  imageUrl,
  size = 44,
  className,
  ringClassName,
}) => {
  const { palette } = useTheme();
  const [errored, setErrored] = useState(false);
  const showImage = imageUrl && !errored;

  const containerStyle: ViewStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };
  const imageStyle: ImageStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    backgroundColor: palette.surface,
  };

  return (
    <View
      className={cn(
        'items-center justify-center rounded-full bg-primary-100 dark:bg-primary-900/40',
        ringClassName,
      )}
      style={containerStyle}
    >
      {showImage ? (
        <Image
          source={{ uri: imageUrl }}
          onError={() => setErrored(true)}
          style={imageStyle}
        />
      ) : (
        <Text
          style={{
            fontFamily: 'Fraunces_500Medium',
            fontSize: size * 0.42,
            color: palette.foreground,
            letterSpacing: -0.5,
          }}
          className={cn(className)}
        >
          {getInitials(name)}
        </Text>
      )}
    </View>
  );
};
