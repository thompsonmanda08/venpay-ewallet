import {
  Bell,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  Fingerprint,
  Globe,
  Lock,
  Mail,
  MessageSquare,
  Shield,
  Smartphone,
  TrashIcon,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppBar from '@/components/ui/appbar';
import { Button } from '@/components/ui/button';
import { Eyebrow } from '@/components/ui/typography';
import { useTheme } from '@/components/providers/theme-provider';
import { cn } from '@/lib/utils';

type Settings = {
  notifications: {
    push: boolean;
    email: boolean;
    sms: boolean;
    transactions: boolean;
    promotions: boolean;
  };
  privacy: {
    showBalance: boolean;
    activityStatus: boolean;
  };
  security: {
    biometric: boolean;
    twoFactor: boolean;
    sessionTimeout: string;
  };
  preferences: {
    language: string;
    currency: string;
    autoBackup: boolean;
  };
};

export default function AccountSettingsScreen() {
  const { palette } = useTheme();
  const [settings, setSettings] = useState<Settings>({
    notifications: {
      push: true,
      email: true,
      sms: false,
      transactions: true,
      promotions: false,
    },
    privacy: { showBalance: true, activityStatus: true },
    security: { biometric: false, twoFactor: false, sessionTimeout: '15 min' },
    preferences: { language: 'English', currency: 'ZMW', autoBackup: true },
  });

  const update = <K extends keyof Settings>(
    category: K,
    key: keyof Settings[K],
    value: any,
  ) => {
    setSettings((prev) => ({
      ...prev,
      [category]: { ...prev[category], [key]: value },
    }));
  };

  const Row = ({
    Icon,
    title,
    subtitle,
    value,
    type = 'switch',
    onPress,
    destructive,
    showDivider = true,
  }: {
    Icon: any;
    title: string;
    subtitle?: string;
    value?: any;
    type?: 'switch' | 'select' | 'action';
    onPress?: () => void;
    destructive?: boolean;
    showDivider?: boolean;
  }) => (
    <View>
      <Pressable
        className="flex-row items-center px-5 py-4"
        onPress={type === 'switch' ? undefined : onPress}
        disabled={type === 'switch' && !onPress}
      >
        <View
          className={cn(
            'mr-4 h-10 w-10 items-center justify-center rounded-2xl',
            destructive
              ? 'bg-destructive-50 dark:bg-destructive-800/30'
              : 'bg-surface dark:bg-dark-surface',
          )}
        >
          <Icon
            size={16}
            color={destructive ? palette.destructive : palette.foreground}
          />
        </View>
        <View className="flex-1">
          <Text
            style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
            className={cn(
              'text-sm',
              destructive
                ? 'text-destructive'
                : 'text-foreground dark:text-dark-foreground',
            )}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text className="mt-0.5 text-xs text-muted-foreground dark:text-dark-muted-foreground">
              {subtitle}
            </Text>
          ) : null}
        </View>
        {type === 'switch' ? (
          <Switch
            value={!!value}
            onValueChange={() => onPress && onPress()}
            trackColor={{ false: palette.border, true: palette.primary }}
            thumbColor="#FFFFFF"
          />
        ) : type === 'select' ? (
          <Text
            style={{ fontFamily: 'JetBrainsMono_500Medium' }}
            className="text-xs uppercase tracking-widest text-muted-foreground dark:text-dark-muted-foreground"
          >
            {value}
          </Text>
        ) : null}
      </Pressable>
      {showDivider ? (
        <View className="ml-[68px] h-px bg-hairline dark:bg-dark-hairline" />
      ) : null}
    </View>
  );

  const showLanguage = () =>
    Alert.alert('Language', 'Choose your preferred language', [
      { text: 'English', onPress: () => update('preferences', 'language', 'English') },
      { text: 'Bemba', onPress: () => update('preferences', 'language', 'Bemba') },
      { text: 'Nyanja', onPress: () => update('preferences', 'language', 'Nyanja') },
      { text: 'Cancel', style: 'cancel' },
    ]);

  const showCurrency = () =>
    Alert.alert('Currency', 'Pick your default', [
      { text: 'ZMW · Zambian Kwacha', onPress: () => update('preferences', 'currency', 'ZMW') },
      { text: 'USD · US Dollar', onPress: () => update('preferences', 'currency', 'USD') },
      { text: 'Cancel', style: 'cancel' },
    ]);

  const showSession = () =>
    Alert.alert('Session timeout', 'Auto sign-out after', [
      { text: '5 min', onPress: () => update('security', 'sessionTimeout', '5 min') },
      { text: '15 min', onPress: () => update('security', 'sessionTimeout', '15 min') },
      { text: '30 min', onPress: () => update('security', 'sessionTimeout', '30 min') },
      { text: '1 hour', onPress: () => update('security', 'sessionTimeout', '1 hour') },
      { text: 'Cancel', style: 'cancel' },
    ]);

  const Group = ({
    title,
    children,
  }: {
    title: string;
    children: React.ReactNode;
  }) => (
    <>
      <Eyebrow className="mt-6 mb-2 px-1">{title}</Eyebrow>
      <View className="overflow-hidden rounded-3xl border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated">
        {children}
      </View>
    </>
  );

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-dark-background" edges={['top']}>
      <AppBar showBack title="Settings" eyebrow="Account" />
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 80 }}>
        <Group title="Notifications">
          <Row
            Icon={Bell}
            title="Push"
            subtitle="On-device alerts"
            value={settings.notifications.push}
            onPress={() => update('notifications', 'push', !settings.notifications.push)}
          />
          <Row
            Icon={Mail}
            title="Email"
            subtitle="Summaries and receipts"
            value={settings.notifications.email}
            onPress={() => update('notifications', 'email', !settings.notifications.email)}
          />
          <Row
            Icon={MessageSquare}
            title="SMS"
            subtitle="Transaction confirmations"
            value={settings.notifications.sms}
            onPress={() => update('notifications', 'sms', !settings.notifications.sms)}
          />
          <Row
            Icon={CreditCard}
            title="Transaction alerts"
            subtitle="Every credit and debit"
            value={settings.notifications.transactions}
            onPress={() =>
              update('notifications', 'transactions', !settings.notifications.transactions)
            }
          />
          <Row
            Icon={Bell}
            title="Promotional"
            subtitle="Offers and rewards"
            value={settings.notifications.promotions}
            onPress={() =>
              update('notifications', 'promotions', !settings.notifications.promotions)
            }
            showDivider={false}
          />
        </Group>

        <Group title="Privacy">
          <Row
            Icon={settings.privacy.showBalance ? Eye : EyeOff}
            title="Show balance on home"
            value={settings.privacy.showBalance}
            onPress={() =>
              update('privacy', 'showBalance', !settings.privacy.showBalance)
            }
          />
          <Row
            Icon={Globe}
            title="Activity status"
            subtitle="Let contacts see you're active"
            value={settings.privacy.activityStatus}
            onPress={() =>
              update('privacy', 'activityStatus', !settings.privacy.activityStatus)
            }
            showDivider={false}
          />
        </Group>

        <Group title="Security">
          <Row
            Icon={Fingerprint}
            title="Biometrics"
            subtitle="Face or fingerprint unlock"
            value={settings.security.biometric}
            onPress={() =>
              update('security', 'biometric', !settings.security.biometric)
            }
          />
          <Row
            Icon={Shield}
            title="Two-factor authentication"
            subtitle="Required on new devices"
            value={settings.security.twoFactor}
            onPress={() =>
              update('security', 'twoFactor', !settings.security.twoFactor)
            }
          />
          <Row
            Icon={Lock}
            title="Session timeout"
            type="select"
            value={settings.security.sessionTimeout}
            onPress={showSession}
            showDivider={false}
          />
        </Group>

        <Group title="Preferences">
          <Row
            Icon={Globe}
            title="Language"
            type="select"
            value={settings.preferences.language}
            onPress={showLanguage}
          />
          <Row
            Icon={CreditCard}
            title="Default currency"
            type="select"
            value={settings.preferences.currency}
            onPress={showCurrency}
          />
          <Row
            Icon={Smartphone}
            title="Auto-backup"
            subtitle="Sync to VenPay cloud"
            value={settings.preferences.autoBackup}
            onPress={() =>
              update('preferences', 'autoBackup', !settings.preferences.autoBackup)
            }
            showDivider={false}
          />
        </Group>

        <Group title="Account actions">
          <Row
            Icon={Download}
            title="Export data"
            subtitle="Receive a copy of your account"
            type="action"
            onPress={() =>
              Alert.alert('Export queued', 'We will email you a copy shortly.')
            }
          />
          <Row
            Icon={TrashIcon}
            title="Delete account"
            subtitle="Permanent and irreversible"
            type="action"
            destructive
            onPress={() =>
              Alert.alert(
                'Delete account',
                'This cannot be undone. Are you sure?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', style: 'destructive' },
                ],
              )
            }
            showDivider={false}
          />
        </Group>

        <View className="mt-8">
          <Button
            variant="primary"
            size="lg"
            onPress={() => Alert.alert('Saved', 'Your settings have been updated.')}
          >
            Save settings
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
