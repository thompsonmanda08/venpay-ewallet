import { X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

import DialpadKeypad from '@/components/DialPadKeypad';
import DialpadPin from '@/components/DialPadPin';
import { useTheme } from '@/components/providers/theme-provider';
import { Eyebrow } from '@/components/ui/typography';
import { MAX_PIN_LENGTH } from '@/constants';

const { width } = Dimensions.get('window');
const dialPadContent = [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, 'X'];
const dialPadSize = Math.min(width * 0.19, 68);
const dialPadTextSize = dialPadSize * 0.37;
const pinLength = MAX_PIN_LENGTH;
const pinDotSize = 14;

interface PINModalProps {
  visible: boolean;
  onClose: () => void;
  updateConfirmPIN?: (data: any) => void;
}

export const PINModal: React.FC<PINModalProps> = ({
  visible,
  onClose,
  updateConfirmPIN,
}) => {
  const { palette } = useTheme();
  const [code, setCode] = useState<number[]>([]);

  useEffect(() => {
    if (!visible) setCode([]);
  }, [visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View
            className="flex-1 justify-end"
            style={{ backgroundColor: 'rgba(31, 22, 17, 0.45)' }}
          >
            <View
              className="rounded-t-[36px] border-t border-border bg-background dark:border-dark-border dark:bg-dark-background"
              style={{
                paddingBottom: Platform.OS === 'ios' ? 40 : 24,
              }}
            >
              <View className="items-center pt-3">
                <View className="h-1 w-12 rounded-full bg-hairline dark:bg-dark-hairline" />
              </View>

              <View className="px-6 pt-6">
                <View className="flex-row items-start justify-between">
                  <View className="flex-1">
                    <Eyebrow>Authorisation</Eyebrow>
                    <Text
                      style={{
                        fontFamily: 'Fraunces_500Medium',
                        letterSpacing: -0.8,
                      }}
                      className="mt-1 text-3xl text-foreground dark:text-dark-foreground"
                    >
                      Enter your PIN.
                    </Text>
                    <Text className="mt-2 text-sm text-muted-foreground dark:text-dark-muted-foreground">
                      Your 5-digit PIN authorises this payment.
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => {
                      setCode([]);
                      onClose();
                    }}
                    className="h-11 w-11 items-center justify-center rounded-full border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated"
                  >
                    <X size={16} color={palette.foreground} />
                  </Pressable>
                </View>
              </View>

              <View className="mt-8 items-center px-6">
                <DialpadPin
                  pinLength={pinLength}
                  pinSize={pinDotSize}
                  code={code}
                  dialPadContent={dialPadContent}
                />
              </View>

              <View className="mt-8 px-6 pb-2">
                <DialpadKeypad
                  onComplete={(c) => {
                    updateConfirmPIN?.({
                      pin: c.join(''),
                      isConfirmed: true,
                    });
                    setCode([]);
                    onClose();
                  }}
                  dialPadContent={dialPadContent}
                  pinLength={pinLength}
                  setCode={setCode}
                  code={code}
                  dialPadSize={dialPadSize}
                  dialPadTextSize={dialPadTextSize}
                />
              </View>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </Modal>
  );
};
