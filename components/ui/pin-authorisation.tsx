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

import { useTheme } from '@/components/providers/theme-provider';
import { Eyebrow } from '@/components/ui/typography';
import { MAX_PIN_LENGTH } from '@/constants';

const { width } = Dimensions.get('window');

// Circle button sizing — large enough to show the ring clearly
const BTN_SIZE = Math.min(width * 0.24, 86);
const BTN_FONT_SIZE = BTN_SIZE * 0.38;
const PIN_DOT_SIZE = 14;
const ROW_GAP = 20;
const COL_GAP = Math.min(width * 0.1, 36);

const TOP_ROWS = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
];

interface PinAuthorisationProps {
  visible: boolean;
  onClose: () => void;
  /** Called with the entered PIN string once all digits are entered. */
  onComplete: (pin: string) => void;
  title?: string;
  subtitle?: string;
}

export const PinAuthorisation: React.FC<PinAuthorisationProps> = ({
  visible,
  onClose,
  onComplete,
  title = 'Enter your PIN.',
  subtitle = 'Your 5-digit PIN authorises this payment.',
}) => {
  const { palette } = useTheme();
  const [code, setCode] = useState<number[]>([]);

  useEffect(() => {
    if (!visible) setCode([]);
  }, [visible]);

  const handleClose = () => {
    setCode([]);
    onClose();
  };

  const handlePress = (digit: number) => {
    setCode((prev) => {
      if (prev.length >= MAX_PIN_LENGTH) return prev;
      const next = [...prev, digit];
      if (next.length === MAX_PIN_LENGTH) {
        setTimeout(() => {
          onComplete(next.join(''));
          setCode([]);
        }, 80);
      }
      return next;
    });
  };

  const handleDelete = () => setCode((prev) => prev.slice(0, -1));
  const handleClear = () => setCode([]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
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
              style={{ paddingBottom: Platform.OS === 'ios' ? 40 : 24 }}
            >
              {/* Drag handle */}
              <View className="items-center pt-3">
                <View className="h-1 w-12 rounded-full bg-hairline dark:bg-dark-hairline" />
              </View>

              {/* Header */}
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
                      {title}
                    </Text>
                    <Text className="mt-2 text-sm text-muted-foreground dark:text-dark-muted-foreground">
                      {subtitle}
                    </Text>
                  </View>
                  <Pressable
                    onPress={handleClose}
                    className="h-11 w-11 items-center justify-center rounded-full border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated"
                  >
                    <X size={16} color={palette.foreground} />
                  </Pressable>
                </View>
              </View>

              {/* PIN dot indicator */}
              <View className="mt-8 items-center">
                <View style={{ flexDirection: 'row', gap: 14 }}>
                  {Array.from({ length: MAX_PIN_LENGTH }).map((_, i) => {
                    const filled = i < code.length;
                    return (
                      <View
                        key={i}
                        style={{
                          width: PIN_DOT_SIZE,
                          height: PIN_DOT_SIZE,
                          borderRadius: PIN_DOT_SIZE / 2,
                          borderWidth: 1.5,
                          borderColor: filled
                            ? palette.primary
                            : palette.border,
                          backgroundColor: filled
                            ? palette.primary
                            : 'transparent',
                        }}
                      />
                    );
                  })}
                </View>
              </View>

              {/* Keypad */}
              <View
                style={{
                  marginTop: 32,
                  paddingBottom: 8,
                  alignSelf: 'stretch',
                  alignItems: 'center',
                }}
              >
                {/* Rows 1–9 */}
                {TOP_ROWS.map((row) => (
                  <View
                    key={row[0]}
                    style={{
                      flexDirection: 'row',
                      gap: COL_GAP,
                      marginBottom: ROW_GAP,
                    }}
                  >
                    {row.map((digit) => (
                      <DialButton
                        key={digit}
                        label={String(digit)}
                        size={BTN_SIZE}
                        fontSize={BTN_FONT_SIZE}
                        borderColor={palette.foreground}
                        bgColor={palette.surface}
                        textColor={palette.foreground}
                        onPress={() => handlePress(digit)}
                      />
                    ))}
                  </View>
                ))}

                {/* Bottom row: Clear | 0 | Delete */}
                <View
                  style={{
                    flexDirection: 'row',
                    gap: COL_GAP,
                    alignItems: 'center',
                  }}
                >
                  <ActionLabel
                    label="Clear"
                    size={BTN_SIZE}
                    textColor={palette.mutedForeground}
                    onPress={handleClear}
                  />
                  <DialButton
                    label="0"
                    size={BTN_SIZE}
                    fontSize={BTN_FONT_SIZE}
                    borderColor={palette.foreground}
                    bgColor={palette.surface}
                    textColor={palette.foreground}
                    onPress={() => handlePress(0)}
                  />
                  <ActionLabel
                    label="Delete"
                    size={BTN_SIZE}
                    textColor={palette.mutedForeground}
                    onPress={handleDelete}
                  />
                </View>
              </View>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </Modal>
  );
};

// ─── Sub-components ──────────────────────────────────────────────────────────

interface DialButtonProps {
  label: string;
  size: number;
  fontSize: number;
  borderColor: string;
  bgColor: string;
  textColor: string;
  onPress: () => void;
}

const DialButton: React.FC<DialButtonProps> = ({
  label,
  size,
  fontSize,
  borderColor,
  bgColor,
  textColor,
  onPress,
}) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => ({
      width: size,
      height: size,
      borderRadius: size / 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: pressed ? borderColor + '18' : bgColor,
      borderWidth: 1.5,
      borderColor: borderColor,
    })}
  >
    <Text
      style={{
        fontFamily: 'Fraunces_500Medium',
        fontSize,
        color: textColor,
        letterSpacing: -0.5,
        includeFontPadding: false,
        textAlignVertical: 'center',
      }}
    >
      {label}
    </Text>
  </Pressable>
);

interface ActionLabelProps {
  label: string;
  size: number;
  textColor: string;
  onPress: () => void;
}

const ActionLabel: React.FC<ActionLabelProps> = ({
  label,
  size,
  textColor,
  onPress,
}) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => ({
      width: size,
      height: size,
      alignItems: 'center',
      justifyContent: 'center',
      opacity: pressed ? 0.5 : 1,
    })}
  >
    <Text
      style={{
        fontFamily: 'PlusJakartaSans_500Medium',
        fontSize: 13,
        color: textColor,
        letterSpacing: 0.2,
      }}
    >
      {label}
    </Text>
  </Pressable>
);
