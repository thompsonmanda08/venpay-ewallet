import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import {
  ArrowLeft,
  Bell,
  Shield,
  Eye,
  EyeOff,
  Smartphone,
  CreditCard,
  Globe,
  Lock,
  Fingerprint,
  Mail,
  MessageSquare,
} from 'lucide-react-native';

import { colors } from '@/constants/colors';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function AccountSettingsScreen() {
  const [settings, setSettings] = useState({
    notifications: {
      push: true,
      email: true,
      sms: false,
      transactions: true,
      promotions: false,
    },
    privacy: {
      showBalance: true,
      profileVisibility: 'friends',
      activityStatus: true,
    },
    security: {
      biometric: false,
      twoFactor: false,
      sessionTimeout: '15min',
    },
    preferences: {
      language: 'English',
      currency: 'ZMW',
      autoBackup: true,
    },
  });

  const updateSetting = (
    category: keyof typeof settings,
    key: string,
    value: any,
  ) => {
    setSettings((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value,
      },
    }));
  };

  const SettingItem = ({
    icon: Icon,
    title,
    subtitle,
    value,
    type = 'switch',
    onPress,
    options = [],
  }: {
    icon: any;
    title: string;
    subtitle?: string;
    value?: any;
    type?: 'switch' | 'select' | 'action';
    onPress?: () => void;
    options?: string[];
  }) => (
    <Card style={{ marginBottom: 12 }}>
      <TouchableOpacity
        onPress={onPress}
        disabled={type === 'switch'}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          opacity: type === 'action' ? 1 : 0.9,
        }}
      >
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: colors.primary[100],
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 16,
          }}
        >
          <Icon size={20} color={colors.primary[500]} />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 16,
              fontWeight: '500',
              color: colors.gray[900],
              marginBottom: subtitle ? 2 : 0,
            }}
          >
            {title}
          </Text>
          {subtitle && (
            <Text
              style={{
                fontSize: 14,
                color: colors.gray[600],
              }}
            >
              {subtitle}
            </Text>
          )}
        </View>
        {type === 'switch' && (
          <Switch
            value={value}
            onValueChange={(newValue) => onPress && onPress()}
            trackColor={{
              false: colors.gray[300],
              true: colors.primary[500],
            }}
            thumbColor={colors.white}
          />
        )}
        {type === 'select' && (
          <Text
            style={{
              fontSize: 14,
              color: colors.gray[600],
              marginRight: 8,
            }}
          >
            {value}
          </Text>
        )}
      </TouchableOpacity>
    </Card>
  );

  const showLanguageOptions = () => {
    Alert.alert('Select Language', 'Choose your preferred language', [
      {
        text: 'English',
        onPress: () => updateSetting('preferences', 'language', 'English'),
      },
      {
        text: 'Bemba',
        onPress: () => updateSetting('preferences', 'language', 'Bemba'),
      },
      {
        text: 'Nyanja',
        onPress: () => updateSetting('preferences', 'language', 'Nyanja'),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const showCurrencyOptions = () => {
    Alert.alert('Select Currency', 'Choose your preferred currency', [
      {
        text: 'ZMW (Zambian Kwacha)',
        onPress: () => updateSetting('preferences', 'currency', 'ZMW'),
      },
      {
        text: 'USD (US Dollar)',
        onPress: () => updateSetting('preferences', 'currency', 'USD'),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const showSessionTimeoutOptions = () => {
    Alert.alert('Session Timeout', 'Choose when to automatically log out', [
      {
        text: '5 minutes',
        onPress: () => updateSetting('security', 'sessionTimeout', '5min'),
      },
      {
        text: '15 minutes',
        onPress: () => updateSetting('security', 'sessionTimeout', '15min'),
      },
      {
        text: '30 minutes',
        onPress: () => updateSetting('security', 'sessionTimeout', '30min'),
      },
      {
        text: '1 hour',
        onPress: () => updateSetting('security', 'sessionTimeout', '1hour'),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <Stack.Screen
        options={{
          title: 'Account Settings',
          headerStyle: { backgroundColor: colors.primary[500] },
          headerTintColor: colors.white,
          headerTitleStyle: { fontWeight: 'bold' },
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <ArrowLeft size={24} color={colors.white} />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }}>
        {/* Notifications Section */}
        <Text
          style={{
            fontSize: 18,
            fontWeight: '600',
            color: colors.gray[900],
            marginBottom: 16,
          }}
        >
          Notifications
        </Text>

        <SettingItem
          icon={Bell}
          title="Push Notifications"
          subtitle="Receive notifications on your device"
          value={settings.notifications.push}
          onPress={() =>
            updateSetting('notifications', 'push', !settings.notifications.push)
          }
        />

        <SettingItem
          icon={Mail}
          title="Email Notifications"
          subtitle="Receive notifications via email"
          value={settings.notifications.email}
          onPress={() =>
            updateSetting(
              'notifications',
              'email',
              !settings.notifications.email,
            )
          }
        />

        <SettingItem
          icon={MessageSquare}
          title="SMS Notifications"
          subtitle="Receive notifications via SMS"
          value={settings.notifications.sms}
          onPress={() =>
            updateSetting('notifications', 'sms', !settings.notifications.sms)
          }
        />

        <SettingItem
          icon={CreditCard}
          title="Transaction Alerts"
          subtitle="Get notified of all transactions"
          value={settings.notifications.transactions}
          onPress={() =>
            updateSetting(
              'notifications',
              'transactions',
              !settings.notifications.transactions,
            )
          }
        />

        <SettingItem
          icon={Bell}
          title="Promotional Offers"
          subtitle="Receive offers and promotions"
          value={settings.notifications.promotions}
          onPress={() =>
            updateSetting(
              'notifications',
              'promotions',
              !settings.notifications.promotions,
            )
          }
        />

        {/* Privacy Section */}
        <Text
          style={{
            fontSize: 18,
            fontWeight: '600',
            color: colors.gray[900],
            marginTop: 32,
            marginBottom: 16,
          }}
        >
          Privacy
        </Text>

        <SettingItem
          icon={settings.privacy.showBalance ? Eye : EyeOff}
          title="Show Balance"
          subtitle="Display wallet balance on home screen"
          value={settings.privacy.showBalance}
          onPress={() =>
            updateSetting(
              'privacy',
              'showBalance',
              !settings.privacy.showBalance,
            )
          }
        />

        <SettingItem
          icon={Globe}
          title="Activity Status"
          subtitle="Show when you're active"
          value={settings.privacy.activityStatus}
          onPress={() =>
            updateSetting(
              'privacy',
              'activityStatus',
              !settings.privacy.activityStatus,
            )
          }
        />

        {/* Security Section */}
        <Text
          style={{
            fontSize: 18,
            fontWeight: '600',
            color: colors.gray[900],
            marginTop: 32,
            marginBottom: 16,
          }}
        >
          Security
        </Text>

        <SettingItem
          icon={Fingerprint}
          title="Biometric Authentication"
          subtitle="Use fingerprint or face ID"
          value={settings.security.biometric}
          onPress={() =>
            updateSetting('security', 'biometric', !settings.security.biometric)
          }
        />

        <SettingItem
          icon={Shield}
          title="Two-Factor Authentication"
          subtitle="Add extra security to your account"
          value={settings.security.twoFactor}
          onPress={() =>
            updateSetting('security', 'twoFactor', !settings.security.twoFactor)
          }
        />

        <SettingItem
          icon={Lock}
          title="Session Timeout"
          subtitle="Automatically log out after inactivity"
          value={settings.security.sessionTimeout}
          type="select"
          onPress={showSessionTimeoutOptions}
        />

        {/* Preferences Section */}
        <Text
          style={{
            fontSize: 18,
            fontWeight: '600',
            color: colors.gray[900],
            marginTop: 32,
            marginBottom: 16,
          }}
        >
          Preferences
        </Text>

        <SettingItem
          icon={Globe}
          title="Language"
          subtitle="Choose your preferred language"
          value={settings.preferences.language}
          type="select"
          onPress={showLanguageOptions}
        />

        <SettingItem
          icon={CreditCard}
          title="Default Currency"
          subtitle="Primary currency for transactions"
          value={settings.preferences.currency}
          type="select"
          onPress={showCurrencyOptions}
        />

        <SettingItem
          icon={Smartphone}
          title="Auto Backup"
          subtitle="Automatically backup your data"
          value={settings.preferences.autoBackup}
          onPress={() =>
            updateSetting(
              'preferences',
              'autoBackup',
              !settings.preferences.autoBackup,
            )
          }
        />

        {/* Account Actions */}
        <Text
          style={{
            fontSize: 18,
            fontWeight: '600',
            color: colors.gray[900],
            marginTop: 32,
            marginBottom: 16,
          }}
        >
          Account Actions
        </Text>

        <TouchableOpacity
          onPress={() =>
            Alert.alert(
              'Export Data',
              'Your data export will be sent to your email address.',
            )
          }
        >
          <Card style={{ marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: colors.primary,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginRight: 16,
                }}
              >
                <Mail size={20} color={colors.white} />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '500',
                    color: colors.gray[900],
                    marginBottom: 2,
                  }}
                >
                  Export Data
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    color: colors.gray[600],
                  }}
                >
                  Download your account data
                </Text>
              </View>
            </View>
          </Card>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() =>
            Alert.alert(
              'Delete Account',
              'Are you sure you want to delete your account? This action cannot be undone.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive' },
              ],
            )
          }
        >
          <Card
            style={{
              marginBottom: 24,
              borderColor: colors.secondary[200],
              borderWidth: 1,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: colors.secondary[100],
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginRight: 16,
                }}
              >
                <Shield size={20} color={colors.secondary[500]} />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '500',
                    color: colors.secondary[500],
                    marginBottom: 2,
                  }}
                >
                  Delete Account
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    color: colors.gray[600],
                  }}
                >
                  Permanently delete your account
                </Text>
              </View>
            </View>
          </Card>
        </TouchableOpacity>

        {/* Save Button */}
        <Button
          onPress={() => Alert.alert('Success', 'Settings saved successfully!')}
        >
          Save Settings
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}
