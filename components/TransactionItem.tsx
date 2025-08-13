import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import {
  ArrowUpRight,
  ArrowDownLeft,
  ArrowUp,
  ArrowDown,
  CreditCard,
  Plus,
  RotateCcw,
  Receipt,
  Wallet,
} from 'lucide-react-native';
import { Transaction } from '@/types';
import { colors, getStatusColor } from '@/constants/colors';
import { capitalize, cn, formatCurrency } from '@/lib/utils';

interface TransactionItemProps {
  transaction: Transaction;
  onPress?: () => void;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({
  transaction,
  onPress,
}) => {
  const getTransactionIcon = (type: string) => {
    const iconProps = { size: 20, color: colors.white };

    switch (type) {
      case 'deposit':
        return <ArrowDown {...iconProps} />;
      case 'withdrawal':
        return <ArrowUp {...iconProps} />;
      case 'transfer_in':
        return <ArrowDownLeft {...iconProps} />;
      case 'transfer_out':
        return <ArrowUpRight {...iconProps} />;
      case 'payment':
        return <CreditCard {...iconProps} />;
      case 'refund':
        return <RotateCcw {...iconProps} />;
      case 'top_up':
        return <Plus {...iconProps} />;
      case 'fees':
        return <Receipt {...iconProps} />;
      default:
        return <Wallet {...iconProps} />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'deposit':
      case 'transfer_in':
      case 'refund':
      case 'top_up':
        return 'bg-green-500'; // Money coming in
      case 'withdrawal':
      case 'transfer_out':
      case 'payment':
      case 'fees':
        return 'bg-red-500'; // Money going out
      default:
        return 'bg-primary';
    }
  };

  const formatAmount = (amount: number, type: string) => {
    let isPositive = false;
    if (
      type == 'deposit' ||
      type == 'transfer_in' ||
      type == 'top_up' ||
      type == 'refund'
    ) {
      isPositive = true;
    }
    const sign = isPositive ? '+' : '-';

    return formatCurrency(parseFloat(`${sign}${Math.abs(amount).toFixed(2)}`));
  };

  // ISO 8601 date string to day, month, year HH:MM
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isRed = (type: string) => {
    switch (type) {
      case 'withdrawal':
      case 'withdraw':
      case 'transfer_out':
      case 'payment':
      case 'fees':
        return true; // Money going out
      default:
        return false;
    }
  };

  const title = capitalize(transaction.description.split(' ')[0]);

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <View className="items-center flex-row mt-4 mb-4">
        <View
          className={cn(
            'items-center justify-center mr-4 shadow-black/10 shadow-sm rounded-full w-12 h-12',
            getTransactionColor(transaction.transaction_type),
          )}
        >
          {getTransactionIcon(transaction.transaction_type)}
        </View>

        <View className="flex-1 gap-1">
          <Text
            className="font-semibold text-foreground text-lg"
            numberOfLines={1}
          >
            {capitalize(
              title.toLowerCase() == 'top'
                ? 'Deposit'
                : title.toLowerCase() == 'bill'
                  ? 'Bill Payment'
                  : title,
            )}
          </Text>
          <Text className="font-normal text-gray-500">
            {formatDate(transaction.processed_at)}
          </Text>
        </View>

        <View className="items-end flex flex-col justify-end gap-0.5">
          <Text
            className={cn('px-2 py-0.5 font-semibold text-xl', {
              'text-green-600': !isRed(transaction.transaction_type),
              'text-red-600': isRed(transaction.transaction_type),
            })}
          >
            {formatAmount(
              parseFloat(transaction.amount),
              transaction?.transaction_type,
            )}
          </Text>
          <Text
            className={cn(
              'text-sm px-2 py-0.5 capitalize font-medium',
              getStatusColor(transaction.status),
            )}
          >
            {transaction.status}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};
