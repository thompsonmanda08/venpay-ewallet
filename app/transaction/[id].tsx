import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { ArrowLeft, Share2, Download } from 'lucide-react-native';

import { colors } from '@/constants/colors';
import { Card } from '@/components/ui/card';
import { useTransaction } from '@/services/transaction-services';
import { Spinner } from '@/components/ui/spinner';

export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: transaction, isLoading } = useTransaction(id);

  const handleShare = async () => {
    if (!transaction) return;

    try {
      await Share.share({
        message: `Transaction Receipt\n\nAmount: ${transaction.currency} ${Math.abs(transaction.amount).toFixed(2)}\nDescription: ${transaction.description}\nReference: ${transaction.reference}\nDate: ${new Date(transaction.date).toLocaleDateString()}`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center">
        <Spinner size={'large'} loadingText="Loading transaction details..." />
      </View>
    );
  }

  if (!transaction) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
          <Text style={{ fontSize: 16, color: colors.gray[500] }}>
            Transaction not found
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const getStatusColor = () => {
    switch (transaction.status) {
      case 'completed':
        return colors.success;
      case 'pending':
        return colors.warning;
      case 'failed':
        return colors.error;
      default:
        return colors.gray[500];
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft size={24} color={colors.gray[600]} />
        </TouchableOpacity>
        <Text
          style={{
            fontSize: 18,
            fontWeight: '600',
            color: colors.gray[900],
          }}
        >
          Transaction Details
        </Text>
        <TouchableOpacity onPress={handleShare}>
          <Share2 size={24} color={colors.gray[600]} />
        </TouchableOpacity>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }}>
        {/* Amount Card */}
        <Card style={{ alignItems: 'center', marginBottom: 20 }}>
          <Text
            style={{
              fontSize: 14,
              color: colors.gray[600],
              marginBottom: 8,
            }}
          >
            {transaction.type === 'send'
              ? 'Amount Sent'
              : transaction.type === 'receive'
                ? 'Amount Received'
                : transaction.type === 'deposit'
                  ? 'Amount Deposited'
                  : transaction.type === 'withdraw'
                    ? 'Amount Withdrawn'
                    : 'Amount Paid'}
          </Text>
          <Text
            style={{
              fontSize: 36,
              fontWeight: 'bold',
              color:
                transaction.amount >= 0 ? colors.success : colors.gray[900],
              marginBottom: 8,
            }}
          >
            {transaction.currency} {Math.abs(transaction.amount).toFixed(2)}
          </Text>
          <View
            style={{
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: 12,
              backgroundColor: getStatusColor() + '20',
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: '500',
                color: getStatusColor(),
                textTransform: 'capitalize',
              }}
            >
              {transaction.status}
            </Text>
          </View>
        </Card>

        {/* Transaction Details */}
        <Card>
          <Text
            style={{
              fontSize: 18,
              fontWeight: '600',
              color: colors.gray[900],
              marginBottom: 16,
            }}
          >
            Transaction Details
          </Text>

          <View style={{ gap: 16 }}>
            <View>
              <Text
                style={{
                  fontSize: 14,
                  color: colors.gray[600],
                  marginBottom: 4,
                }}
              >
                Description
              </Text>
              <Text
                style={{
                  fontSize: 16,
                  color: colors.gray[900],
                }}
              >
                {transaction.description}
              </Text>
            </View>

            <View>
              <Text
                style={{
                  fontSize: 14,
                  color: colors.gray[600],
                  marginBottom: 4,
                }}
              >
                Reference Number
              </Text>
              <Text
                style={{
                  fontSize: 16,
                  color: colors.gray[900],
                  fontFamily: 'monospace',
                }}
              >
                {transaction.reference}
              </Text>
            </View>

            <View>
              <Text
                style={{
                  fontSize: 14,
                  color: colors.gray[600],
                  marginBottom: 4,
                }}
              >
                Date & Time
              </Text>
              <Text
                style={{
                  fontSize: 16,
                  color: colors.gray[900],
                }}
              >
                {formatDate(transaction.date)}
              </Text>
            </View>

            {transaction.recipient && (
              <View>
                <Text
                  style={{
                    fontSize: 14,
                    color: colors.gray[600],
                    marginBottom: 4,
                  }}
                >
                  Recipient
                </Text>
                <Text
                  style={{
                    fontSize: 16,
                    color: colors.gray[900],
                  }}
                >
                  {transaction.recipient}
                </Text>
              </View>
            )}

            {transaction.sender && (
              <View>
                <Text
                  style={{
                    fontSize: 14,
                    color: colors.gray[600],
                    marginBottom: 4,
                  }}
                >
                  Sender
                </Text>
                <Text
                  style={{
                    fontSize: 16,
                    color: colors.gray[900],
                  }}
                >
                  {transaction.sender}
                </Text>
              </View>
            )}

            {transaction.category && (
              <View>
                <Text
                  style={{
                    fontSize: 14,
                    color: colors.gray[600],
                    marginBottom: 4,
                  }}
                >
                  Category
                </Text>
                <Text
                  style={{
                    fontSize: 16,
                    color: colors.gray[900],
                  }}
                >
                  {transaction.category}
                </Text>
              </View>
            )}
          </View>
        </Card>

        {/* Actions */}
        <View
          style={{
            flexDirection: 'row',
            gap: 12,
            marginTop: 20,
          }}
        >
          <TouchableOpacity
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 12,
              borderRadius: 8,
              backgroundColor: colors.primary[500],
            }}
            onPress={handleShare}
          >
            <Share2 size={20} color={colors.white} />
            <Text
              style={{
                marginLeft: 8,
                fontSize: 16,
                fontWeight: '600',
                color: colors.white,
              }}
            >
              Share
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 12,
              borderRadius: 8,
              backgroundColor: colors.gray[200],
            }}
          >
            <Download size={20} color={colors.gray[700]} />
            <Text
              style={{
                marginLeft: 8,
                fontSize: 16,
                fontWeight: '600',
                color: colors.gray[700],
              }}
            >
              Download
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
