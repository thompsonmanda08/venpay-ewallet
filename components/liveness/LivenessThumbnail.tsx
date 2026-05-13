import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

interface LivenessThumbnailProps {
  uri: string | null;
  index: number;
}

export function LivenessThumbnail({ uri, index }: LivenessThumbnailProps) {
  if (uri) {
    return (
      <View style={styles.filled}>
        <Image source={{ uri }} style={styles.image} resizeMode="cover" />
      </View>
    );
  }
  return (
    <View style={styles.empty}>
      <Text style={styles.number}>{index + 1}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: {
    width: 72,
    height: 72,
    borderRadius: 36,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#34d399',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  number: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 16,
    fontWeight: '600',
  },
});
