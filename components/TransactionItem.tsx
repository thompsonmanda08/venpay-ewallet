import {
  ArrowDownLeft,
  ArrowUpRight,
  CreditCard,
  Plus,
  Receipt,
  RotateCcw,
  Wallet,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Money } from '@/components/ui/typography';
import { Transaction } from '@/types';
import { capitalize, cn } from '@/lib/utils';
import { useTheme } from '@/components/providers/theme-provider';

interface TransactionItemProps {
  transaction: Transaction;
  onPress?: () => void;
  showSeparator?: boolean;
}

const INFLOW_TYPES = new Set([
  'deposit',
  'transfer_in',
  'refund',
  'top_up',
]);

const titleFromDescription = (description: string) => {
  const first = description?.split(' ')[0]?.toLowerCase() ?? '';
  if (first === 'top') return 'Top up';
  if (first === 'bill') return 'Bill payment';
  return capitalize(first);
};

const formatRelative = (iso: string) => {
  if (!iso) return '';
  const date = new Date(iso);
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const TransactionItem: React.FC<TransactionItemProps> = ({
  transaction,
  onPress,
  showSeparator = true,
}) => {
  const { palette } = useTheme();
  const isInflow = INFLOW_TYPES.has(transaction.transaction_type);

  const Icon = (() => {
    switch (transaction.transaction_type) {
      case 'deposit':
      case 'top_up':
        return Plus;
      case 'withdrawal':
        return ArrowUpRight;
      case 'transfer_in':
        return ArrowDownLeft;
      case 'transfer_out':
        return ArrowUpRight;
      case 'payment':
        return CreditCard;
      case 'refund':
        return RotateCcw;
      case 'fees':
        return Receipt;
      default:
        return Wallet;
    }
  })();

  const iconBg = isInflow ? 'bg-jade-100 dark:bg-jade-900/30' : 'bg-primary-100 dark:bg-primary-900/30';
  const iconColor = isInflow ? palette.success : palette.primary;

  return (
    <Pressable onPress={onPress}>
      <View className="flex-row items-center py-4">
        <View
          className={cn('mr-4 h-12 w-12 items-center justify-center rounded-2xl', iconBg)}
        >
          <Icon size={18} color={iconColor} />
        </View>

        <View className="flex-1">
          <Text
            style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
            className="text-base text-foreground dark:text-dark-foreground"
            numberOfLines={1}
          >
            {titleFromDescription(transaction.description)}
          </Text>
          <Text
            style={{ fontFamily: 'PlusJakartaSans_400Regular' }}
            className="mt-0.5 text-xs text-muted-foreground dark:text-dark-muted-foreground"
            numberOfLines={1}
          >
            {formatRelative(transaction.processed_at || transaction.created_at)}
            {' · '}
            {transaction.reference_id?.slice(-6)?.toUpperCase()}
          </Text>
        </View>

        <View className="items-end ml-3">
          <Money
            value={isInflow ? Math.abs(parseFloat(transaction.amount)) : -Math.abs(parseFloat(transaction.amount))}
            size="md"
            showSign
            className={cn(
              isInflow
                ? 'text-jade-600 dark:text-jade-300'
                : 'text-foreground dark:text-dark-foreground',
            )}
          />
          <View className="mt-1">
            <Badge text={transaction.status} />
          </View>
        </View>
      </View>
      {showSeparator ? (
        <View className="h-px bg-hairline dark:bg-dark-hairline" />
      ) : null}
    </Pressable>
  );
};
