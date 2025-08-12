import { X } from 'lucide-react-native';
import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Animated,
  Dimensions,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  PanResponder,
  Image,
} from 'react-native';

import { colors, primary } from '@/constants/colors';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';
import images from '@/constants/images';
import { cn } from '@/lib/utils';
import { useTheme } from '../providers/theme-provider';

interface AuthBottomSheetProps {
  visible: boolean;
  onClose: () => void;
}

const { width, height: screenHeight } = Dimensions.get('window');

export const AuthBottomSheet: React.FC<AuthBottomSheetProps> = ({
  visible,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const slideAnim = useRef(new Animated.Value(0)).current;
  const sheetAnim = useRef(new Animated.Value(screenHeight)).current;
  const sheetHeightPercentage = 0.91;

  useEffect(() => {
    if (visible) {
      Animated.timing(sheetAnim, {
        toValue: screenHeight * (1 - sheetHeightPercentage),
        duration: 300,
        useNativeDriver: false,
      }).start();
    } else {
      Animated.timing(sheetAnim, {
        toValue: screenHeight,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  }, [visible, screenHeight, sheetHeightPercentage]);

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: activeTab === 'login' ? 0 : width,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [activeTab]);

  const handleTabChange = (tab: 'login' | 'register') => {
    setActiveTab(tab);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          sheetAnim.setValue(
            screenHeight * (1 - sheetHeightPercentage) + gestureState.dy,
          );
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        const { dy, vy } = gestureState;
        if (dy > screenHeight * sheetHeightPercentage * 0.4 || vy > 0.5) {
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

  const { theme } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 bg-foreground/5 dark:bg-dark-background/80 backdrop-blur-sm justify-end">
          <TouchableWithoutFeedback>
            <Animated.View
              style={[
                {
                  // backgroundColor: colors.card,
                  // borderTopLeftRadius: 24,
                  // borderTopRightRadius: 24,
                  paddingBottom: Platform.OS === 'ios' ? 60 : 40,
                  // width: '100%',
                  // position: 'absolute',
                  // bottom: 0,
                },
                { transform: [{ translateY: sheetAnim }] },
                { height: `${sheetHeightPercentage * 100}%` },
              ]}
              className={
                'w-full rounded-t-3xl absolute bottom-0 bg-card dark:bg-dark-card'
              }
            >
              <View
                // style={{
                //   alignItems: 'center',
                //   paddingVertical: 12,
                //   borderBottomWidth: 1,
                //   borderBottomColor: colors.border,
                //   position: 'relative',
                // }}
                className="py-6 relative border-b border-border dark:border-dark-border"
                {...panResponder.panHandlers}
              >
                <View
                  style={{
                    width: 60,
                    height: 5,
                    borderRadius: 3,
                    backgroundColor: colors.border,
                    position: 'absolute',
                    left: '43%',
                    top: 12,
                  }}
                  className="w-14 h-1 rounded-full bg-border/50 absolute left-1/3 top-3"
                />
                <TouchableOpacity
                  // style={styles.closeButton}
                  onPress={onClose}
                  className="bg-primary/15 p-2 absolute top-1 right-2 rounded-full"
                >
                  <X size={20} color={primary[300]} />
                </TouchableOpacity>
              </View>

              {/* <View className="flex-row items-center gap-2 px-8">
                <Image
                  source={images.logoIcon}
                  className="w-10 aspect-square"
                  resizeMode="contain"
                />
                <Text style={styles.title}>Welcome to zampost-wallet</Text>
              </View>

              <View style={styles.tabContainer}>
                <TouchableOpacity
                  style={[
                    styles.tabButton,
                    activeTab === 'login' && styles.activeTabButton,
                  ]}
                  onPress={() => handleTabChange('login')}
                >
                  <Text
                    style={[
                      styles.tabText,
                      activeTab === 'login' && styles.activeTabText,
                    ]}
                  >
                    Login
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.tabButton,
                    activeTab === 'register' && styles.activeTabButton,
                  ]}
                  onPress={() => handleTabChange('register')}
                >
                  <Text
                    style={[
                      styles.tabText,
                      activeTab === 'register' && styles.activeTabText,
                    ]}
                  >
                    Register
                  </Text>
                </TouchableOpacity>
              </View> */}
              <View className="flex-row items-center gap-2 px-4">
                <Image
                  source={images.logoIcon}
                  className="w-10 aspect-square"
                  resizeMode="contain"
                />
                <Text
                  // style={styles.title}
                  className="text-2xl font-bold my-4 text-foreground dark:text-dark-foreground px- ml-2"
                >
                  Welcome to zampost-wallet
                </Text>
              </View>

              <View
                // style={{
                //   flexDirection: 'row',
                //   marginHorizontal: 24,
                //   marginBottom: 24,
                //   borderRadius: 10,
                //   backgroundColor: primary[50],
                //   padding: 4,
                // }}
                className="flex-row mx-4 mb-4  rounded-2xl bg-primary-50 p-2 h-16"
              >
                <TouchableOpacity
                  // style={[
                  //   {
                  //     flex: 1,
                  //     paddingVertical: 12,
                  //     alignItems: 'center',
                  //     borderRadius: 12,
                  //   },
                  //   activeTab === 'login' && styles.activeTabButton,
                  // ]}
                  className={cn(
                    'flex-1 items-center justify-center rounded-xl',
                    {
                      'bg-primary': activeTab === 'login',
                    },
                  )}
                  onPress={() => handleTabChange('login')}
                >
                  <Text
                    // style={[
                    //   {
                    //     fontSize: 16,
                    //     fontWeight: '600',
                    //     color: primary[700],
                    //   },
                    //   activeTab === 'login' && styles.activeTabText,
                    // ]}
                    className={cn('text-xl font-medium text-primary-700', {
                      'text-white': activeTab === 'login',
                    })}
                  >
                    Login
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  // style={[
                  //   styles.tabButton,
                  //   activeTab === 'register' && styles.activeTabButton,
                  // ]}
                  className={cn(
                    'flex-1 items-center justify-center rounded-xl',
                    {
                      'bg-primary': activeTab === 'register',
                    },
                  )}
                  onPress={() => handleTabChange('register')}
                >
                  <Text
                    // style={[
                    //   styles.tabText,
                    //   activeTab === 'register' && styles.activeTabText,
                    // ]}
                    className={cn('text-xl font-medium text-primary-700', {
                      'text-white': activeTab === 'register',
                    })}
                  >
                    Register
                  </Text>
                </TouchableOpacity>
              </View>

              <View
                style={{
                  position: 'relative',
                  overflow: 'hidden',
                  flex: 1,
                  paddingBottom: 32,
                }}
              >
                <Animated.View
                  style={[
                    {
                      position: 'absolute',
                      width: '100%',
                      height: '100%',
                    },
                    {
                      transform: [
                        {
                          translateX: slideAnim.interpolate({
                            inputRange: [0, width],
                            outputRange: [0, -width],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  <LoginForm handleTabChange={handleTabChange} />
                </Animated.View>

                <Animated.View
                  style={[
                    {
                      position: 'absolute',
                      width: '100%',
                      height: '100%',
                    },
                    {
                      transform: [
                        {
                          translateX: slideAnim.interpolate({
                            inputRange: [0, width],
                            outputRange: [width, 0],
                          }),
                        },
                      ],
                    },
                  ]}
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
