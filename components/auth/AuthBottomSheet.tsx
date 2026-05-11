import { X } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

import { useTheme } from '@/components/providers/theme-provider';
import { Eyebrow } from '@/components/ui/typography';
import { cn } from '@/lib/utils';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';

interface AuthBottomSheetProps {
  visible: boolean;
  onClose: () => void;
}

const { width, height: screenHeight } = Dimensions.get('window');
const sheetHeightPercentage = 0.92;

export const AuthBottomSheet: React.FC<AuthBottomSheetProps> = ({
  visible,
  onClose,
}) => {
  const { palette } = useTheme();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const slideAnim = useRef(new Animated.Value(0)).current;
  const sheetAnim = useRef(new Animated.Value(screenHeight)).current;

  useEffect(() => {
    Animated.timing(sheetAnim, {
      toValue: visible ? screenHeight * (1 - sheetHeightPercentage) : screenHeight,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [visible]);

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: activeTab === 'login' ? 0 : width,
      duration: 280,
      useNativeDriver: true,
    }).start();
  }, [activeTab]);

  const handleTabChange = (tab: 'login' | 'register') => setActiveTab(tab);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) {
          sheetAnim.setValue(
            screenHeight * (1 - sheetHeightPercentage) + g.dy,
          );
        }
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > screenHeight * sheetHeightPercentage * 0.4 || g.vy > 0.5) {
          onClose();
        } else {
          Animated.spring(sheetAnim, {
            toValue: screenHeight * (1 - sheetHeightPercentage),
            useNativeDriver: false,
          }).start();
        }
      },
    }),
  ).current;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View
          className="flex-1 justify-end"
          style={{ backgroundColor: 'rgba(31, 22, 17, 0.45)' }}
        >
          <TouchableWithoutFeedback>
            <Animated.View
              style={[
                {
                  paddingBottom: Platform.OS === 'ios' ? 60 : 40,
                  transform: [{ translateY: sheetAnim }],
                  height: `${sheetHeightPercentage * 100}%`,
                },
              ]}
              className="absolute bottom-0 w-full rounded-t-[36px] border-t border-border bg-background dark:border-dark-border dark:bg-dark-background"
            >
              <View
                className="items-center pt-3"
                {...panResponder.panHandlers}
              >
                <View className="h-1 w-12 rounded-full bg-hairline dark:bg-dark-hairline" />
              </View>

              <View className="flex-row items-start justify-between px-6 pt-5">
                <View className="flex-1">
                  <Eyebrow>VenPay · Welcome</Eyebrow>
                  <Text
                    style={{
                      fontFamily: 'Fraunces_500Medium',
                      letterSpacing: -0.8,
                    }}
                    className="mt-1 text-3xl text-foreground dark:text-dark-foreground"
                  >
                    Continue.
                  </Text>
                </View>
                <Pressable
                  onPress={onClose}
                  className="h-11 w-11 items-center justify-center rounded-full border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated"
                >
                  <X size={16} color={palette.foreground} />
                </Pressable>
              </View>

              <View className="mx-6 mt-5 flex-row rounded-full border border-border bg-surface p-1 dark:border-dark-border dark:bg-dark-surface">
                {(['login', 'register'] as const).map((tab) => {
                  const active = activeTab === tab;
                  return (
                    <Pressable
                      key={tab}
                      onPress={() => handleTabChange(tab)}
                      className={cn(
                        'flex-1 items-center justify-center rounded-full py-2.5',
                        active
                          ? 'bg-foreground dark:bg-dark-foreground'
                          : '',
                      )}
                    >
                      <Text
                        style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
                        className={cn(
                          'text-sm',
                          active
                            ? 'text-background dark:text-dark-background'
                            : 'text-foreground/70 dark:text-dark-foreground/70',
                        )}
                      >
                        {tab === 'login' ? 'Sign in' : 'Create account'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View className="flex-1 overflow-hidden">
                <Animated.View
                  style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    transform: [
                      {
                        translateX: slideAnim.interpolate({
                          inputRange: [0, width],
                          outputRange: [0, -width],
                        }),
                      },
                    ],
                  }}
                >
                  <LoginForm handleTabChange={handleTabChange} onCloseSheet={onClose} />
                </Animated.View>

                <Animated.View
                  style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    transform: [
                      {
                        translateX: slideAnim.interpolate({
                          inputRange: [0, width],
                          outputRange: [width, 0],
                        }),
                      },
                    ],
                  }}
                >
                  <RegisterForm handleTabChange={handleTabChange} />
                </Animated.View>
              </View>
            </Animated.View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};
