import React from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import { LucideIcon } from 'lucide-react-native';
import { colors } from '@/constants/colors';

interface QuickActionButtonProps {
  title: string;
  icon: LucideIcon;
  onPress: () => void;
  color?: string;
}

export const QuickActionButton: React.FC<QuickActionButtonProps> = ({
  title,
  icon: Icon,
  onPress,
  color = colors.primary,
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        alignItems: 'center',
        flex: 1,
        paddingVertical: 16,
      }}
      activeOpacity={0.8}
    >
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: color,
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: 12,
        }}
      >
        <Icon size={26} color={colors.white} />
      </View>
      <Text
        style={{
          fontSize: 13,
          fontWeight: '500',
          color: colors.gray[800],
          textAlign: 'center',
        }}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
};
