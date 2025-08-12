import React, { useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router, Redirect } from 'expo-router';
import { ArrowLeft, Share2, Download } from 'lucide-react-native';

import { colors } from '@/constants/colors';
import { Card } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { cn, formatCurrency } from '@/lib/utils';
import { useWalletStore } from '@/stores/walletStore';

export default function TransactionDetailScreen() {
  const { selectedTransaction, setSelectedTransaction } = useWalletStore();

  if (!selectedTransaction) {
    return <Redirect href="/(tabs)/history" />;
  }

  const getStatusColor = () => {
    switch (selectedTransaction?.status) {
      case 'completed':
        return 'text-green-600 bg-green-50 rounded-md';
      case 'pending':
        return 'text-yellow-600 bg-yellow-50 rounded-md';
      case 'failed':
        return 'text-red-600 bg-red-50 rounded-md';
      default:
        return 'text-primary bg-slate-50 rounded-md';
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
  const handleShare = async () => {
    if (!selectedTransaction) return;

    try {
      await Share.share({
        message: `Transaction Receipt\n\nAmount: ${Math.abs(parseFloat(selectedTransaction?.amount)).toFixed(2)}\nDescription: ${selectedTransaction?.description}\nReference: ${selectedTransaction?.reference_id}\nDate: ${new Date(selectedTransaction?.processed_at).toLocaleDateString()}`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const getTransactionLabel = (type: string) => {
    switch (type) {
      case 'deposit':
        return 'Amount Deposited';
      case 'withdrawal':
        return 'Amount Withdrawn';
      case 'transfer_in':
        return 'Amount Received';
      case 'transfer_out':
        return 'Amount Sent';
      case 'payment':
        return 'Amount Paid';
      case 'refund':
        return 'Amount Refunded';
      case 'top_up':
        return 'Top Up Amount';
      case 'fees':
        return 'Fees Charged';
      default:
        return 'Amount';
    }
  };

  // const getTransactionIcon = () => {
  //   const iconProps = { size: 20, color: colors.white };

  //   switch (selectedTransaction?.type) {
  //     case 'deposit':
  //       return <ArrowDown {...iconProps} />;
  //     case 'withdrawal':
  //       return <ArrowUp {...iconProps} />;
  //     case 'transfer_in':
  //       return <ArrowDownLeft {...iconProps} />;
  //     case 'transfer_out':
  //       return <ArrowUpRight {...iconProps} />;
  //     case 'payment':
  //       return <CreditCard {...iconProps} />;
  //     case 'refund':
  //       return <RotateCcw {...iconProps} />;
  //     case 'top_up':
  //       return <Plus {...iconProps} />;
  //     case 'fees':
  //       return <Receipt {...iconProps} />;
  //     default:
  //       return <Wallet {...iconProps} />;
  //   }
  // };

  const formatAmount = (amount: number, type: string) => {
    let isPositive = false;
    if (type === 'deposit' || type === 'transfer_in' || type === 'top_up') {
      isPositive = true;
    }
    const sign = isPositive ? '+' : '-';

    return formatCurrency(parseFloat(`${sign}${Math.abs(amount).toFixed(2)}`));
  };

  // CLEAR SELECTED TRANSACTION
  useEffect(() => {
    return () => {
      setSelectedTransaction(null);
    };
  }, []);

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
          <Text className="font-bold mb-3 text-sm text-foreground/80">
            {getTransactionLabel(selectedTransaction?.transaction_type)}
          </Text>

          <Text
            style={{
              fontSize: 36,
              fontWeight: 'bold',
              color:
                parseFloat(selectedTransaction?.amount) >= 0
                  ? colors.success
                  : colors.gray[900],
              marginBottom: 8,
            }}
          >
            {formatAmount(
              parseFloat(selectedTransaction.amount),
              selectedTransaction?.transaction_type,
            )}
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
              className={cn(
                'text-sm px-2 py-0.5 capitalize font-medium',
                getStatusColor(),
              )}
            >
              {selectedTransaction?.status}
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
                {selectedTransaction?.description}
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
                {selectedTransaction?.reference_id}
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
                {formatDate(selectedTransaction?.processed_at)}
              </Text>
            </View>

            {/* {selectedTransaction?.recipient && (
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
                  {selectedTransaction?.recipient}
                </Text>
              </View>
            )}

            {selectedTransaction?.sender && (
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
                  {selectedTransaction?.sender}
                </Text>
              </View>
            )} */}

            {/* {selectedTransaction?.category && (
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
                  {selectedTransaction?.category}
                </Text>
              </View>
            )} */}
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
