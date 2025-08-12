import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Edit3,
  X,
} from 'lucide-react-native';
import { useAuthStore } from '@/stores/authStore';
import { colors } from '@/constants/colors';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function PersonalInfoScreen() {
  const { user, updateUser } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    dateOfBirth: user?.dateOfBirth || '',
    nrcNumber: user?.nrcNumber || '',
  });

  const handleSave = () => {
    if (!formData.firstName || !formData.lastName || !formData.email) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    updateUser({
      ...user!,
      ...formData,
    });

    setIsEditing(false);
    Alert.alert('Success', 'Profile updated successfully');
  };

  const handleCancel = () => {
    setFormData({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: user?.address || '',
      dateOfBirth: user?.dateOfBirth || '',
      nrcNumber: user?.nrcNumber || '',
    });
    setIsEditing(false);
  };

  const InfoField = ({
    icon: Icon,
    label,
    value,
    field,
    required = false,
    editable = true,
  }: {
    icon: any;
    label: string;
    value: string;
    field: keyof typeof formData;
    required?: boolean;
    editable?: boolean;
  }) => (
    <Card style={{ marginBottom: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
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
              fontSize: 12,
              color: colors.gray[600],
              marginBottom: 4,
            }}
          >
            {label} {required && '*'}
          </Text>
          {isEditing && editable ? (
            <TextInput
              value={formData[field]}
              onChangeText={(text) =>
                setFormData({ ...formData, [field]: text })
              }
              style={{
                fontSize: 16,
                color: colors.gray[900],
                borderBottomWidth: 1,
                borderBottomColor: colors.gray[300],
                paddingVertical: 4,
              }}
              placeholder={`Enter ${label.toLowerCase()}`}
            />
          ) : (
            <Text
              style={{
                fontSize: 16,
                color: value ? colors.gray[900] : colors.gray[400],
              }}
            >
              {value || `No ${label.toLowerCase()} provided`}
            </Text>
          )}
        </View>
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      <Stack.Screen
        options={{
          title: 'Personal Information',
          headerStyle: { backgroundColor: colors.primary[500] },
          headerTintColor: colors.white,
          headerTitleStyle: { fontWeight: 'bold' },
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <ArrowLeft size={24} color={colors.white} />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity
              onPress={() => {
                if (isEditing) {
                  handleCancel();
                } else {
                  setIsEditing(true);
                }
              }}
            >
              {isEditing ? (
                <X size={24} color={colors.white} />
              ) : (
                <Edit3 size={24} color={colors.white} />
              )}
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }}>
        {/* Profile Picture Section */}
        <Card style={{ marginBottom: 24, alignItems: 'center' }}>
          <View
            style={{
              width: 100,
              height: 100,
              borderRadius: 50,
              backgroundColor: colors.primary[100],
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: 16,
            }}
          >
            <User size={50} color={colors.primary[500]} />
          </View>
          <Text
            style={{
              fontSize: 20,
              fontWeight: '600',
              color: colors.gray[900],
              marginBottom: 4,
            }}
          >
            {user?.firstName} {user?.lastName}
          </Text>
          <View
            style={{
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: 12,
              backgroundColor: user?.isVerified
                ? colors.success + '20'
                : colors.warning + '20',
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: '500',
                color: user?.isVerified ? colors.success : colors.warning,
              }}
            >
              {user?.isVerified ? 'Verified Account' : 'Pending Verification'}
            </Text>
          </View>
        </Card>

        {/* Personal Information Fields */}
        <Text
          style={{
            fontSize: 18,
            fontWeight: '600',
            color: colors.gray[900],
            marginBottom: 16,
          }}
        >
          Personal Details
        </Text>

        <InfoField
          icon={User}
          label="First Name"
          value={formData.firstName}
          field="firstName"
          required
        />

        <InfoField
          icon={User}
          label="Last Name"
          value={formData.lastName}
          field="lastName"
          required
        />

        <InfoField
          icon={Mail}
          label="Email Address"
          value={formData.email}
          field="email"
          required
        />

        <InfoField
          icon={Phone}
          label="Phone Number"
          value={formData.phone}
          field="phone"
          required
        />

        <InfoField
          icon={Calendar}
          label="Date of Birth"
          value={formData.dateOfBirth}
          field="dateOfBirth"
        />

        <InfoField
          icon={MapPin}
          label="Address"
          value={formData.address}
          field="address"
        />

        <InfoField
          icon={User}
          label="NRC Number"
          value={formData.nrcNumber}
          field="nrcNumber"
          editable={false}
        />

        {/* Account Status */}
        <Text
          style={{
            fontSize: 18,
            fontWeight: '600',
            color: colors.gray[900],
            marginTop: 24,
            marginBottom: 16,
          }}
        >
          Account Status
        </Text>

        <Card>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 12,
            }}
          >
            <Text style={{ fontSize: 14, color: colors.gray[600] }}>
              Account Type
            </Text>
            <Text
              style={{
                fontSize: 14,
                fontWeight: '500',
                color: colors.gray[900],
              }}
            >
              Personal
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 12,
            }}
          >
            <Text style={{ fontSize: 14, color: colors.gray[600] }}>
              Member Since
            </Text>
            <Text
              style={{
                fontSize: 14,
                fontWeight: '500',
                color: colors.gray[900],
              }}
            >
              January 2024
            </Text>
          </View>
          <View
            style={{ flexDirection: 'row', justifyContent: 'space-between' }}
          >
            <Text style={{ fontSize: 14, color: colors.gray[600] }}>
              Verification Status
            </Text>
            <Text
              style={{
                fontSize: 14,
                fontWeight: '500',
                color: user?.isVerified ? colors.success : colors.warning,
              }}
            >
              {user?.isVerified ? 'Verified' : 'Pending'}
            </Text>
          </View>
        </Card>

        {/* Save Button */}
        {isEditing && (
          <View style={{ marginTop: 24 }}>
            <Button onPress={handleSave} style={{ marginBottom: 12 }}>
              Save Changes
            </Button>
            <Button onPress={handleCancel} variant="outline">
              Cancel
            </Button>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
