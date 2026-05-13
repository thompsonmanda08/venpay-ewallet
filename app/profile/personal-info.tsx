import { router } from 'expo-router';
import {
  Calendar,
  Edit3,
  IdCard,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { UserAvatar } from '@/components/UserAvatar';
import AppBar from '@/components/ui/appbar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { Eyebrow } from '@/components/ui/typography';
import { useTheme } from '@/components/providers/theme-provider';
import {
  useInvalidateProfile,
  useUserProfile,
} from '@/services/account-services';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';

type FormState = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  dateOfBirth: string;
  identification_no: string;
};

export default function PersonalInfoScreen() {
  const { palette } = useTheme();
  const { user: currentUser, updateUser, setUser } = useAuthStore();
  const { data: userProfile, isLoading } = useUserProfile();
  const invalidateProfile = useInvalidateProfile();

  const user = userProfile?.data || currentUser;

  useEffect(() => {
    if (userProfile?.data && userProfile.data !== currentUser) {
      setUser(userProfile.data);
    }
  }, [userProfile?.data, currentUser, setUser]);

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<FormState>({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address: '',
    dateOfBirth: '',
    identification_no: '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: (user as any).first_name || '',
        last_name: (user as any).last_name || '',
        email: (user as any).email || '',
        phone: (user as any).phone || '',
        address: (user as any).address || '',
        dateOfBirth: (user as any).dateOfBirth || '',
        identification_no: (user as any).identification_no || '',
      });
    }
  }, [user]);

  const handleSave = async () => {
    if (!formData.first_name || !formData.last_name || !formData.email) {
      Alert.alert('Missing fields', 'Please fill in all required fields.');
      return;
    }
    try {
      updateUser({ ...(user as any), ...formData });
      await invalidateProfile();
      setIsEditing(false);
      Alert.alert('Updated', 'Your profile has been saved.');
    } catch {
      Alert.alert('Error', 'Failed to update profile.');
    }
  };

  const handleCancel = () => {
    if (user) {
      setFormData({
        first_name: (user as any).first_name || '',
        last_name: (user as any).last_name || '',
        email: (user as any).email || '',
        phone: (user as any).phone || '',
        address: (user as any).address || '',
        dateOfBirth: (user as any).dateOfBirth || '',
        identification_no: (user as any).identification_no || '',
      });
    }
    setIsEditing(false);
  };

  const Field = ({
    Icon,
    label,
    value,
    field,
    required = false,
    editable = true,
  }: {
    Icon: any;
    label: string;
    value: string;
    field: keyof FormState;
    required?: boolean;
    editable?: boolean;
  }) => (
    <View className="flex-row items-center border-b border-hairline px-5 py-4 dark:border-dark-hairline">
      <View className="mr-4 h-9 w-9 items-center justify-center rounded-2xl bg-surface dark:bg-dark-surface">
        <Icon size={16} color={palette.foreground} />
      </View>
      <View className="flex-1">
        <Text
          style={{ fontFamily: 'PlusJakartaSans_500Medium' }}
          className="text-[11px] uppercase tracking-widest text-muted-foreground dark:text-dark-muted-foreground"
        >
          {label}
          {required ? ' *' : ''}
        </Text>
        {isEditing && editable ? (
          <TextInput
            value={formData[field]}
            onChangeText={(text) => setFormData({ ...formData, [field]: text })}
            style={{
              fontFamily: 'PlusJakartaSans_600SemiBold',
              fontSize: 15,
              color: palette.foreground,
              paddingVertical: 4,
            }}
            placeholder={`Enter ${label.toLowerCase()}`}
            placeholderTextColor={palette.subtleForeground}
          />
        ) : (
          <Text
            style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
            className={cn(
              'mt-0.5 text-sm',
              value
                ? 'text-foreground dark:text-dark-foreground'
                : 'text-muted-foreground dark:text-dark-muted-foreground italic',
            )}
          >
            {value || `Add ${label.toLowerCase()}`}
          </Text>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-dark-background" edges={['top']}>
      <AppBar
        showBack
        eyebrow="Account"
        title="Personal info"
        rightIcon={isEditing ? X : Edit3}
        onRightIconPress={() => (isEditing ? handleCancel() : setIsEditing(true))}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 80 }}>
        {isLoading && !user ? (
          <Spinner loadingText="Loading profile" />
        ) : (
          <>
            <Card
              variant="elevated"
              className="mb-5 items-center border border-border py-8 dark:border-dark-border"
            >
              <UserAvatar
                name={`${(user as any)?.first_name || ''} ${(user as any)?.last_name || ''}`}
                imageUrl={(user as any)?.profile_image || (user as any)?.profile_picture}
                size={88}
              />
              <Text
                style={{ fontFamily: 'Fraunces_500Medium', letterSpacing: -0.5 }}
                className="mt-4 text-2xl text-foreground dark:text-dark-foreground"
              >
                {(user as any)?.first_name || 'First'}{' '}
                {(user as any)?.last_name || 'Last'}
              </Text>
              <View
                className={cn(
                  'mt-3 flex-row items-center rounded-full border px-3 py-1',
                  (user as any)?.isVerified
                    ? 'border-jade-200 bg-jade-50 dark:border-jade-800 dark:bg-jade-900/30'
                    : 'border-warning-50 bg-warning-50 dark:bg-warning-800/30',
                )}
              >
                <ShieldCheck size={12} color={palette.success} />
                <Text
                  style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
                  className={cn(
                    'ml-1.5 text-[10px] uppercase tracking-widest',
                    (user as any)?.isVerified
                      ? 'text-jade-700 dark:text-jade-200'
                      : 'text-warning-800 dark:text-warning-50',
                  )}
                >
                  {(user as any)?.isVerified ? 'Verified' : 'Upgrade KYC'}
                </Text>
              </View>
            </Card>

            <Eyebrow className="mb-2">Personal details</Eyebrow>
            <View className="overflow-hidden rounded-3xl border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated">
              <Field Icon={UserIcon} label="First name" value={formData.first_name} field="first_name" required />
              <Field Icon={UserIcon} label="Last name" value={formData.last_name} field="last_name" required />
              <Field Icon={Mail} label="Email" value={formData.email} field="email" required />
              <Field Icon={Phone} label="Phone" value={formData.phone} field="phone" required />
              <Field Icon={Calendar} label="Date of birth" value={formData.dateOfBirth} field="dateOfBirth" />
              <Field Icon={MapPin} label="Address" value={formData.address} field="address" />
              <Field Icon={IdCard} label="NRC number" value={formData.identification_no} field="identification_no" editable={false} />
            </View>

            <Eyebrow className="mt-6 mb-2">Account status</Eyebrow>
            <View className="overflow-hidden rounded-3xl border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated">
              <StatusRow label="Account type" value="Personal" />
              <StatusRow label="Member since" value="January 2024" />
              <StatusRow
                label="Verification"
                value={(user as any)?.isVerified ? 'Verified' : 'Pending'}
              />
            </View>

            {isEditing ? (
              <View className="mt-6 gap-3">
                <Button variant="primary" size="lg" onPress={handleSave}>
                  Save changes
                </Button>
                <Button variant="outline" onPress={handleCancel}>
                  Cancel
                </Button>
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const StatusRow = ({ label, value }: { label: string; value: string }) => (
  <View className="flex-row items-center justify-between border-b border-hairline px-5 py-4 last:border-b-0 dark:border-dark-hairline">
    <Text className="text-xs uppercase tracking-widest text-muted-foreground dark:text-dark-muted-foreground">
      {label}
    </Text>
    <Text
      style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
      className="text-sm text-foreground dark:text-dark-foreground"
    >
      {value}
    </Text>
  </View>
);
