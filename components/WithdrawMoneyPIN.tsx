import { X } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Text,
  View,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Platform,
  ScrollView,
  KeyboardAvoidingView,
  Keyboard,
} from 'react-native';

import { colors } from '@/constants/colors';
import { z } from 'zod';
import { Ionicons } from '@expo/vector-icons';
import DialpadPin from './DialPadPin';
import DialpadKeypad from './DialPadKeypad';
import { useNavigation } from '@react-navigation/native';

import { StyleSheet, Dimensions } from 'react-native';
import { MAX_PIN_LENGTH } from '@/constants';

const transferSchema = z.object({
  recipient: z.string().min(1, 'Recipient is required'),
  amount: z
    .string()
    .min(1, 'Amount is required')
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      'Amount must be greater than 0',
    ),
  // description: z.string().min(1, 'Description is required'),
});

type TransferFormData = z.infer<typeof transferSchema>;

interface PINModalProps {
  visible: boolean;
  onClose: () => void;
  updateConfirmPIN?: (data: any) => void;
}

const { width, height } = Dimensions.get('window');

const dialPadContent = [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, 'X'];

const dialPadSize = width * 0.2;
const dialPadTextSize = dialPadSize * 0.4;

const pinLength = MAX_PIN_LENGTH;
const pinContainerSize = width / 2;
const pinSize = pinContainerSize / pinLength;

export const PINModal: React.FC<PINModalProps> = ({
  visible,
  onClose,
  // initialValues,
  updateConfirmPIN,
}) => {
  const navigation = useNavigation();
  const [code, setCode] = useState<number[]>([]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
        enabled
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 36} // Adjust as needed
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View className="flex-1 bg-foreground/5 dark:bg-dark-background/80 backdrop-blur-sm justify-end">
            <View
              style={{
                // backgroundColor: colors.card,
                // borderTopLeftRadius: 20,
                // borderTopRightRadius: 20,
                paddingBottom: Platform.OS === 'ios' ? 40 : 24,
                maxHeight: '100%',
              }}
              className={
                'w-full rounded-t-3xl absolute bottom-0 bg-card dark:bg-dark-card'
              }
            >
              <View className="py-6 relative border-b border-border dark:border-dark-border">
                <Text className="text-lg font-semibold text-foreground dark:text-dark-foreground px-4 text-center">
                  Authorization
                </Text>
                <TouchableOpacity
                  className="absolute right-4 top-4 p-2"
                  onPress={() => {
                    setCode([]);
                    onClose();
                  }}
                >
                  <X size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              <View style={styles.textContainer}>
                <Text style={styles.pinText}>Enter PIN</Text>
                <Text style={styles.pinSubText}>
                  Enter your secure 5-digit PIN
                </Text>
                <DialpadPin
                  pinLength={pinLength}
                  pinSize={pinSize}
                  code={code}
                  dialPadContent={dialPadContent}
                />

                <DialpadKeypad
                  onComplete={(code) => {
                    updateConfirmPIN?.({
                      pin: code.join(''),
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
                  navigation={navigation}
                />
              </View>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF0E6',
  },
  textContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 40,
    position: 'relative',
  },
  pinText: {
    fontSize: 30,
    fontWeight: 'medium',
    color: '#5E454B',
    fontFamily: 'WorkSans_300Light',
  },
  pinSubText: {
    fontSize: 18,
    fontWeight: 'medium',
    color: '#5E454B',
    fontFamily: 'WorkSans_500Medium',
    marginVertical: 30,
  },
  dialPadContainer: {
    width: dialPadSize,
    height: dialPadSize,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 10,
    borderRadius: 50,
    borderColor: 'transparent',
  },
  dialPadText: {
    color: '#3F1D38',
    fontSize: dialPadTextSize,
    fontFamily: 'WorkSans_400Regular',
  },
});
