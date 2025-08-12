import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import {
  ArrowUpRight,
  ArrowDownLeft,
  Zap,
  CreditCard,
  Plus,
} from 'lucide-react-native';
import { Transaction } from '@/types';
import { colors } from '@/constants/colors';
import { Card } from './ui/card';

interface TransactionItemProps {
  transaction: Transaction;
  onPress?: () => void;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({
  transaction,
  onPress,
}) => {
  const getTransactionIcon = () => {
    const iconProps = { size: 20, color: colors.white };

    switch (transaction.type) {
      case 'send':
        return <ArrowUpRight {...iconProps} />;
      case 'receive':
        return <ArrowDownLeft {...iconProps} />;
      case 'bill_payment':
        return <Zap {...iconProps} />;
      case 'deposit':
        return <Plus {...iconProps} />;
      case 'withdraw':
        return <CreditCard {...iconProps} />;
      default:
        return <CreditCard {...iconProps} />;
    }
  };

  const getIconBackgroundColor = () => {
    switch (transaction.type) {
      case 'send':
        return colors.secondary[500];
      case 'receive':
        return colors.success;
      case 'bill_payment':
        return colors.warning;
      case 'deposit':
        return colors.primary[500];
      case 'withdraw':
        return colors.gray[500];
      default:
        return colors.gray[500];
    }
  };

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

  const formatAmount = (amount: number) => {
    const sign = amount >= 0 ? '+' : '';
    return `${sign}${transaction.currency} ${Math.abs(amount).toFixed(2)}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={{ marginBottom: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: getIconBackgroundColor(),
              justifyContent: 'center',
              alignItems: 'center',
              marginRight: 12,
            }}
          >
            {getTransactionIcon()}
          </View>

          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 16,
                fontWeight: '600',
                color: colors.gray[900],
                marginBottom: 2,
              }}
              numberOfLines={1}
            >
              {transaction.description}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text
                style={{
                  fontSize: 12,
                  color: colors.gray[500],
                  marginRight: 8,
                }}
              >
                {formatDate(transaction.date)}
              </Text>
              <View
                style={{
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                  borderRadius: 4,
                  backgroundColor: getStatusColor() + '20',
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    color: getStatusColor(),
                    fontWeight: '500',
                    textTransform: 'capitalize',
                  }}
                >
                  {transaction.status}
                </Text>
              </View>
            </View>
          </View>

          <Text
            style={{
              fontSize: 16,
              fontWeight: '600',
              color:
                transaction.amount >= 0 ? colors.success : colors.gray[900],
            }}
          >
            {formatAmount(transaction.amount)}
          </Text>
        </View>
      </Card>
    </TouchableOpacity>
  );
};
