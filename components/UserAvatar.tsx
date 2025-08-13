import React, { useState } from 'react';
import { StyleSheet, Text, View, Image } from 'react-native';
import { colors } from '../constants/colors';

interface UserAvatarProps {
  name: string;
  imageUrl?: string;
  size?: number;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  imageUrl,
  size = 40,
}) => {
  const [imageError, setImageError] = useState(false);

  const fallbackUri = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1c2670&color=ffffff&size=${size}`;
  // const uri = imageUrl && !imageError ? imageUrl : fallbackUri;
  const uri = imageUrl || fallbackUri;

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((word) => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <View
      style={[
        styles.container,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      {imageUrl ? (
        <Image
          source={{ uri }}
          style={[
            styles.avatar,
            { width: size, height: size, borderRadius: size / 2 },
          ]}
          onError={() => setImageError(true)}
          onLoad={() => setImageError(false)}
        />
      ) : (
        <View
          style={[
            styles.avatarFallback,
            { width: size, height: size, borderRadius: size / 2 },
          ]}
        >
          <Text style={[styles.initials, { fontSize: size * 0.4 }]}>
            {getInitials(name)}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  avatar: {
    backgroundColor: colors.card,
  },
  avatarFallback: {
    position: 'absolute',
    top: 0,
    left: 0,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    color: '#fff',
    fontWeight: '600',
  },
});
