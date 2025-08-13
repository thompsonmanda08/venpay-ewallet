import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { useBillers } from '@/services/biller-services';
import { colors } from '@/constants/colors';
import { Spinner } from '@/components/ui/spinner';
import { Card } from '@/components/ui/card';

export default function BillsScreen() {
  const { data: billers, isLoading } = useBillers();

  const handleBillerPress = (billerId: string) => {
    router.push(`/bills/${billerId}` as any);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      {/* Header */}
      <View
        style={{
          backgroundColor: colors.white,
          paddingHorizontal: 20,
          paddingVertical: 16,
          borderBottomWidth: 1,
          borderBottomColor: colors.gray[200],
        }}
      >
        <Text
          style={{
            fontSize: 24,
            fontWeight: 'bold',
            color: colors.gray[900],
          }}
        >
          Pay Bills
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: colors.gray[600],
            marginTop: 4,
          }}
        >
          Pay your utility bills and subscriptions
        </Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }}>
        {isLoading ? (
          <Spinner size={'large'} />
        ) : (
          <>
            {/* Popular Bills */}
            <Text
              style={{
                fontSize: 18,
                fontWeight: '600',
                color: colors.gray[900],
                marginBottom: 16,
              }}
            >
              Popular Bills
            </Text>

            {billers?.map((biller) => (
              <TouchableOpacity
                key={biller.id}
                onPress={() => handleBillerPress(biller.id)}
                activeOpacity={0.7}
              >
                <Card style={{ marginBottom: 12 }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                    }}
                  >
                    <Image
                      source={{ uri: biller.logo }}
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 8,
                        marginRight: 16,
                      }}
                      resizeMode="cover"
                    />
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 16,
                          fontWeight: '600',
                          color: colors.gray[900],
                          marginBottom: 2,
                        }}
                      >
                        {biller.name}
                      </Text>
                      <Text
                        style={{
                          fontSize: 14,
                          color: colors.gray[500],
                        }}
                      >
                        {biller.category}
                      </Text>
                    </View>
                    <ChevronRight size={20} color={colors.gray[400]} />
                  </View>
                </Card>
              </TouchableOpacity>
            ))}

            {/* Categories */}
            {/* <Text
              style={{
                fontSize: 18,
                fontWeight: '600',
                color: colors.gray[900],
                marginTop: 24,
                marginBottom: 16,
              }}
            >
              Categories
            </Text>

            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              {['Utilities', 'Entertainment', 'Internet', 'Insurance'].map(
                (category) => (
                  <TouchableOpacity
                    key={category}
                    style={{
                      flex: 1,
                      minWidth: '45%',
                    }}
                  >
                    <Card
                      style={{
                        alignItems: 'center',
                        paddingVertical: 20,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 16,
                          fontWeight: '500',
                          color: colors.gray[900],
                        }}
                      >
                        {category}
                      </Text>
                    </Card>
                  </TouchableOpacity>
                ),
              )}
            </View> */}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
